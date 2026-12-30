package com.skillbridge.monitoring;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.governance.AuditLogService;
import com.skillbridge.monitoring.BaselineChangeDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BaselineChangeService {

    private final ProjectBaselineRepository baselineRepo;
    private final ProjectChangeRequestRepository changeRequestRepo;
    private final ProjectChangeApprovalRepository approvalRepo;
    private final ProjectRepository projectRepo;
    private final UserRepository userRepo;
    private final AuditLogService auditLogService;
    private final JdbcTemplate jdbcTemplate;

    @Transactional(readOnly = true)
    public BaselineResponse getBaseline(Long projectId) {
        ProjectBaseline b = baselineRepo.findByProjectId(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Baseline not established for project: " + projectId));
        return BaselineResponse.from(b);
    }

    @Transactional(readOnly = true)
    public List<ChangeRequestResponse> listChangeRequests(Long projectId) {
        return changeRequestRepo.findByProjectIdOrderByCreatedAtDesc(projectId).stream()
                .map(cr -> ChangeRequestResponse.from(cr, approvalRepo.findByChangeRequestIdOrderByDecidedAtAsc(cr.getId())))
                .toList();
    }

    @Transactional
    public ChangeRequestResponse createChangeRequest(
            Long projectId,
            CustomUserPrincipal principal,
            CreateChangeRequestPayload req
    ) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User user = userRepo.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ProjectChangeRequest cr = changeRequestRepo.save(ProjectChangeRequest.builder()
                .project(project)
                .requestedByUser(user)
                .title(req.title().trim())
                .category(req.category().trim().toUpperCase())
                .description(req.description().trim())
                .reason(req.reason())
                .originalRequirement(req.originalRequirement())
                .proposedChange(req.proposedChange())
                .additionalCost(req.additionalCost() != null ? req.additionalCost() : BigDecimal.ZERO)
                .additionalDays(req.additionalDays() != null ? req.additionalDays() : 0)
                .milestoneImpact(req.milestoneImpact())
                .requestedByRole(principal.getRole().name())
                .requestedByName(user.getFullName())
                .status("PENDING_REVIEW")
                .build());

        jdbcTemplate.update(
                "INSERT INTO project_activities (project_id, actor_user_id, activity_kind, actor_name, actor_role, summary) " +
                        "VALUES (?, ?, 'CHANGE_REQUEST_CREATED', ?, ?, ?)",
                projectId, user.getId(), user.getFullName(), user.getRole().name(),
                "Submitted change request: " + cr.getTitle()
        );
        auditLogService.record(user, "CHANGE_REQUEST_CREATED", "ChangeRequest:" + cr.getId(),
                "Project:" + projectId + " cost +" + cr.getAdditionalCost() + ", days +" + cr.getAdditionalDays());
        return ChangeRequestResponse.from(cr, List.of());
    }

    @Transactional
    public ChangeRequestResponse decideChangeRequest(
            Long projectId,
            Long crId,
            CustomUserPrincipal principal,
            DecideChangeRequestPayload req
    ) {
        ProjectChangeRequest cr = changeRequestRepo.findById(crId)
                .orElseThrow(() -> new ResourceNotFoundException("Change request not found: " + crId));
        if (!cr.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Change request does not belong to project " + projectId);
        }
        if (!"PENDING_REVIEW".equals(cr.getStatus())) {
            throw new ConflictException("Change request is already finalized (" + cr.getStatus() + ")");
        }
        String role = principal.getRole().name();
        if (approvalRepo.existsByChangeRequestIdAndApproverRole(crId, role)) {
            throw new ConflictException(role + " has already recorded a decision on this change request");
        }

        User approver = userRepo.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        approvalRepo.save(ProjectChangeApproval.builder()
                .changeRequest(cr)
                .approverUser(approver)
                .approverRole(role)
                .approverName(approver.getFullName())
                .approved(req.approved())
                .notes(req.notes())
                .build());

        if (!req.approved()) {
            cr.setStatus("REJECTED");
            changeRequestRepo.save(cr);
            auditLogService.record(approver, "CHANGE_REQUEST_REJECTED", "ChangeRequest:" + crId, "Project:" + projectId);
        } else {
            var approvals = approvalRepo.findByChangeRequestIdOrderByDecidedAtAsc(crId);
            boolean clientOk = approvals.stream().anyMatch(a -> "CLIENT".equals(a.getApproverRole()) && a.isApproved());
            boolean flOk = approvals.stream().anyMatch(a -> "FREELANCER".equals(a.getApproverRole()) && a.isApproved());

            if (clientOk && flOk) {
                cr.setStatus("APPROVED");
                changeRequestRepo.save(cr);
                applyAmendmentToRevisedBaseline(projectId, cr);
                auditLogService.record(approver, "BASELINE_REVISED", "Project:" + projectId,
                        "Approved CR#" + crId + " (+" + cr.getAdditionalCost() + ", +" + cr.getAdditionalDays() + " days)");
            }
        }

        return ChangeRequestResponse.from(cr, approvalRepo.findByChangeRequestIdOrderByDecidedAtAsc(crId));
    }

    private void applyAmendmentToRevisedBaseline(Long projectId, ProjectChangeRequest cr) {
        ProjectBaseline b = baselineRepo.findByProjectId(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Baseline missing for project " + projectId));

        // ONLY revised_* columns change — original_* columns remain permanently immutable
        b.setRevisedContractAmount(b.getRevisedContractAmount().add(cr.getAdditionalCost()));
        b.setRevisedDeadline(b.getRevisedDeadline().plusDays(cr.getAdditionalDays()));
        baselineRepo.save(b);

        jdbcTemplate.update(
                "UPDATE project_budgets SET approved_additional_amount = approved_additional_amount + ?, " +
                        "revised_contract_amount = revised_contract_amount + ? WHERE project_id = ?",
                cr.getAdditionalCost(), cr.getAdditionalCost(), projectId
        );
        jdbcTemplate.update(
                "INSERT INTO project_activities (project_id, actor_user_id, activity_kind, actor_name, actor_role, summary) " +
                        "VALUES (?, NULL, 'BASELINE_REVISED', 'System', 'SYSTEM', ?)",
                projectId,
                "Dual approval complete for CR#" + cr.getId() + ": revised baseline updated (+" + cr.getAdditionalCost() + ", +" + cr.getAdditionalDays() + "d)"
        );
    }
}
