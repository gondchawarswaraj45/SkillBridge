package com.skillbridge.monitoring;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.governance.AuditLogService;
import com.skillbridge.monitoring.MilestoneDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MilestoneService {

    private final ProjectMilestoneRepository milestoneRepo;
    private final MilestoneDeliverableRepository deliverableRepo;
    private final MilestoneApprovalRepository approvalRepo;
    private final ProjectRepository projectRepo;
    private final ContractRepository contractRepo;
    private final UserRepository userRepo;
    private final AuditLogService auditLogService;
    private final JdbcTemplate jdbcTemplate;

    @Transactional(readOnly = true)
    public List<MilestoneResponse> list(Long projectId) {
        return milestoneRepo.findByProjectIdOrderByMilestoneNumberAsc(projectId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public MilestoneResponse create(Long projectId, CreateMilestoneRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        Contract contract = contractRepo.findByProjectId(projectId).orElse(null);
        int nextNum = milestoneRepo.findByProjectIdOrderByMilestoneNumberAsc(projectId).stream()
                .mapToInt(ProjectMilestone::getMilestoneNumber).max().orElse(0) + 1;

        ProjectMilestone saved = milestoneRepo.save(ProjectMilestone.builder()
                .project(project)
                .contract(contract)
                .milestoneNumber(nextNum)
                .title(req.title().trim())
                .description(req.description())
                .budget(req.budget())
                .deadline(req.deadline())
                .expectedDurationDays(req.expectedDurationDays() != null ? req.expectedDurationDays() : 7)
                .paymentStatus("UNFUNDED")
                .status("PENDING")
                .build());
        return toResponse(saved);
    }

    @Transactional
    public MilestoneResponse fund(Long projectId, Long msId, CustomUserPrincipal principal) {
        ProjectMilestone ms = getScoped(projectId, msId);
        if (!"UNFUNDED".equals(ms.getPaymentStatus())) {
            throw new ConflictException("Milestone is already funded or paid (" + ms.getPaymentStatus() + ")");
        }

        ms.setPaymentStatus("FUNDED");
        ms.setStatus("FUNDED");
        milestoneRepo.save(ms);

        jdbcTemplate.update(
                "UPDATE project_budgets SET funded_amount = funded_amount + ?, pending_amount = pending_amount + ? WHERE project_id = ?",
                ms.getBudget(), ms.getBudget(), projectId
        );
        jdbcTemplate.update(
                "UPDATE contracts SET escrow_funded_amount = escrow_funded_amount + ? WHERE project_id = ?",
                ms.getBudget(), projectId
        );

        String ref = "ESC-FUND-" + projectId + "-" + msId + "-" + UUID.randomUUID().toString().substring(0, 8);
        Long freelancerId = ms.getProject().getFreelancer() != null ? ms.getProject().getFreelancer().getId() : null;
        jdbcTemplate.update(
                "INSERT INTO project_transactions (project_id, milestone_id, payer_id, payee_id, txn_type, amount, status, reference_code) " +
                        "VALUES (?, ?, ?, ?, 'ESCROW_DEPOSIT', ?, 'COMPLETED', ?)",
                projectId, msId, principal.getId(), freelancerId, ms.getBudget(), ref
        );
        auditLogService.record(principal.getId(), principal.getFullName(), principal.getRole().name(),
                "MILESTONE_FUNDED", "Milestone:" + msId, "Funded " + ms.getBudget() + " ref=" + ref, null);
        return toResponse(ms);
    }

    @Transactional
    public MilestoneResponse submit(Long projectId, Long msId, CustomUserPrincipal principal, SubmitMilestoneRequest req) {
        ProjectMilestone ms = getScoped(projectId, msId);
        if (!"FUNDED".equals(ms.getPaymentStatus())) {
            throw new ConflictException("Milestone must be funded in escrow before submitting deliverables");
        }
        User user = userRepo.findById(principal.getId()).orElse(null);
        deliverableRepo.save(MilestoneDeliverable.builder()
                .milestone(ms)
                .submittedByUser(user)
                .notes(req.notes().trim())
                .githubUrl(req.githubUrl())
                .demoUrl(req.demoUrl())
                .submittedBy(principal.getFullName())
                .build());

        ms.setStatus("REVISION_REQUESTED".equals(ms.getStatus()) ? "RESUBMITTED" : "SUBMITTED");
        ms.setProgressPercent(100);
        milestoneRepo.save(ms);
        return toResponse(ms);
    }

    @Transactional
    public MilestoneResponse requestRevision(Long projectId, Long msId, CustomUserPrincipal principal, MilestoneRevisionRequest req) {
        ProjectMilestone ms = getScoped(projectId, msId);
        User reviewer = userRepo.findById(principal.getId()).orElse(null);
        approvalRepo.save(MilestoneApproval.builder()
                .milestone(ms)
                .reviewerUser(reviewer)
                .reviewerName(principal.getFullName())
                .decision("REVISION_REQUESTED")
                .notes(req.notes().trim())
                .build());
        ms.setStatus("REVISION_REQUESTED");
        milestoneRepo.save(ms);
        return toResponse(ms);
    }

    @Transactional
    public MilestoneResponse approveAndRelease(Long projectId, Long msId, CustomUserPrincipal principal) {
        ProjectMilestone ms = getScoped(projectId, msId);
        if ("PAID".equals(ms.getPaymentStatus())) {
            throw new ConflictException("Milestone payment has already been released");
        }
        if (!"FUNDED".equals(ms.getPaymentStatus())) {
            throw new ConflictException("Cannot release an unfunded milestone");
        }
        if (!"SUBMITTED".equals(ms.getStatus()) && !"RESUBMITTED".equals(ms.getStatus()) && !"UNDER_REVIEW".equals(ms.getStatus())) {
            throw new BadRequestException("Milestone must be submitted before approval");
        }

        User reviewer = userRepo.findById(principal.getId()).orElse(null);
        approvalRepo.save(MilestoneApproval.builder()
                .milestone(ms)
                .reviewerUser(reviewer)
                .reviewerName(principal.getFullName())
                .decision("APPROVED")
                .notes("Milestone approved and escrow released")
                .build());

        ms.setPaymentStatus("PAID");
        ms.setStatus("COMPLETED");
        ms.setProgressPercent(100);
        milestoneRepo.save(ms);

        jdbcTemplate.update(
                "UPDATE project_budgets SET released_amount = released_amount + ?, pending_amount = pending_amount - ? WHERE project_id = ?",
                ms.getBudget(), ms.getBudget(), projectId
        );

        Long freelancerId = ms.getProject().getFreelancer() != null ? ms.getProject().getFreelancer().getId() : null;
        if (freelancerId != null) {
            jdbcTemplate.update(
                    "UPDATE freelancer_profiles SET wallet_balance = wallet_balance + ? WHERE user_id = ?",
                    ms.getBudget(), freelancerId
            );
        }

        String ref = "ESC-REL-" + projectId + "-" + msId + "-" + UUID.randomUUID().toString().substring(0, 8);
        jdbcTemplate.update(
                "INSERT INTO project_transactions (project_id, milestone_id, payer_id, payee_id, txn_type, amount, status, reference_code) " +
                        "VALUES (?, ?, ?, ?, 'MILESTONE_RELEASE', ?, 'COMPLETED', ?)",
                projectId, msId, principal.getId(), freelancerId, ms.getBudget(), ref
        );
        auditLogService.record(principal.getId(), principal.getFullName(), principal.getRole().name(),
                "MILESTONE_RELEASED", "Milestone:" + msId, "Released " + ms.getBudget() + " ref=" + ref, null);
        return toResponse(ms);
    }

    private ProjectMilestone getScoped(Long projectId, Long msId) {
        ProjectMilestone ms = milestoneRepo.findById(msId)
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found: " + msId));
        if (!ms.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Milestone does not belong to project " + projectId);
        }
        return ms;
    }

    private MilestoneResponse toResponse(ProjectMilestone m) {
        return MilestoneResponse.from(
                m,
                deliverableRepo.findByMilestoneIdOrderBySubmittedAtDesc(m.getId()),
                approvalRepo.findByMilestoneIdOrderByDecidedAtDesc(m.getId())
        );
    }
}
