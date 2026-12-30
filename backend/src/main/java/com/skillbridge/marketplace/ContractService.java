package com.skillbridge.marketplace;

import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.governance.AuditLogService;
import com.skillbridge.marketplace.ContractDtos.ContractResponse;
import com.skillbridge.repository.ContractRepository;
import com.skillbridge.repository.ProjectRepository;
import com.skillbridge.repository.ProposalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class ContractService {

    private final ContractRepository contractRepo;
    private final ProposalRepository proposalRepo;
    private final ProjectRepository projectRepo;
    private final AuditLogService auditLogService;
    private final JdbcTemplate jdbcTemplate;

    /**
     * Atomically accepts a proposal, closes competing bids, creates a formal Contract,
     * establishes the immutable project_baselines row, initializes project_budgets,
     * seeds 3 proportional milestones summing exactly to totalAmount, and logs activity.
     */
    @Transactional
    public ContractResponse acceptProposal(Long clientId, Long proposalId) {
        Proposal proposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new ResourceNotFoundException("Proposal not found: " + proposalId));
        Project project = proposal.getProject();

        if (!project.getClient().getId().equals(clientId)) {
            throw new ForbiddenException("Only the owning Client may accept proposals on this project");
        }
        if (project.getStatus() != ProjectStatus.OPEN) {
            throw new ConflictException("This project is no longer open for hiring");
        }
        if (proposal.getStatus() != ProposalStatus.SUBMITTED && proposal.getStatus() != ProposalStatus.SHORTLISTED) {
            throw new BadRequestException("Only SUBMITTED or SHORTLISTED proposals can be accepted");
        }

        // Reject other active competing proposals on this project
        var allProposals = proposalRepo.findByProjectIdOrderBySubmittedAtDesc(project.getId());
        for (Proposal p : allProposals) {
            if (p.getId().equals(proposal.getId())) {
                p.setStatus(ProposalStatus.ACCEPTED);
            } else if (p.getStatus() == ProposalStatus.SUBMITTED || p.getStatus() == ProposalStatus.SHORTLISTED) {
                p.setStatus(ProposalStatus.REJECTED);
            }
            proposalRepo.save(p);
        }

        LocalDate start = LocalDate.now();
        int durationDays = Math.max(3, proposal.getEstimatedDurationDays());
        LocalDate end = start.plusDays(durationDays);
        BigDecimal total = proposal.getProposedBudget().setScale(2, RoundingMode.HALF_UP);

        project.setFreelancer(proposal.getFreelancer());
        project.setStatus(ProjectStatus.ACTIVE);
        project.setStartDate(start);
        project.setExpectedEndDate(end);
        projectRepo.save(project);

        Contract contract = contractRepo.save(Contract.builder()
                .project(project)
                .proposal(proposal)
                .client(project.getClient())
                .freelancer(proposal.getFreelancer())
                .contractType(project.getContractModel())
                .totalAmount(total)
                .escrowFundedAmount(BigDecimal.ZERO)
                .status(ContractStatus.ACTIVE)
                .signedByClient(true)
                .signedByFreelancer(false)
                .startDate(start)
                .endDate(end)
                .build());

        // Lock immutable Project Baseline (V2 table)
        jdbcTemplate.update(
                "INSERT INTO project_baselines (project_id, contract_id, original_description, agreed_scope, " +
                        "original_features_json, original_task_count, original_contract_amount, revised_contract_amount, " +
                        "original_milestones_json, start_date, original_deadline, revised_deadline, agreed_deliverables_json) " +
                        "VALUES (?, ?, ?, ?, '[]', 0, ?, ?, '[]', ?, ?, ?, '[]')",
                project.getId(), contract.getId(), project.getDescription(), project.getTitle(),
                total, total, start, end, end
        );

        // Initialize Project Budget Ledger (V2 table)
        jdbcTemplate.update(
                "INSERT INTO project_budgets (project_id, original_contract_amount, funded_amount, released_amount, " +
                        "pending_amount, approved_additional_amount, revised_contract_amount) VALUES (?, ?, 0, 0, 0, 0, ?)",
                project.getId(), total, total
        );

        // Seed 3 proportional milestones summing exactly to totalAmount (30% / 40% / remainder)
        BigDecimal m1 = total.multiply(new BigDecimal("0.30")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal m2 = total.multiply(new BigDecimal("0.40")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal m3 = total.subtract(m1).subtract(m2);
        int d1 = Math.max(1, durationDays * 3 / 10);
        int d2 = Math.max(d1 + 1, durationDays * 7 / 10);

        jdbcTemplate.update(
                "INSERT INTO project_milestones (project_id, contract_id, milestone_number, title, description, budget, deadline, expected_duration_days, payment_status, status) " +
                        "VALUES (?, ?, 1, 'Discovery & Architecture', 'Initial design, specs & baseline confirmation', ?, ?, ?, 'UNFUNDED', 'PENDING')",
                project.getId(), contract.getId(), m1, start.plusDays(d1), d1
        );
        jdbcTemplate.update(
                "INSERT INTO project_milestones (project_id, contract_id, milestone_number, title, description, budget, deadline, expected_duration_days, payment_status, status) " +
                        "VALUES (?, ?, 2, 'Core Implementation', 'Primary development & integration deliverables', ?, ?, ?, 'UNFUNDED', 'PENDING')",
                project.getId(), contract.getId(), m2, start.plusDays(d2), d2 - d1
        );
        jdbcTemplate.update(
                "INSERT INTO project_milestones (project_id, contract_id, milestone_number, title, description, budget, deadline, expected_duration_days, payment_status, status) " +
                        "VALUES (?, ?, 3, 'QA, Deployment & Handover', 'Testing, bug fixes, docs & final launch', ?, ?, ?, 'UNFUNDED', 'PENDING')",
                project.getId(), contract.getId(), m3, end, Math.max(1, durationDays - d2)
        );

        // Record activity + immutable audit log
        jdbcTemplate.update(
                "INSERT INTO project_activities (project_id, actor_user_id, activity_kind, actor_name, actor_role, summary) " +
                        "VALUES (?, ?, 'CONTRACT_ESTABLISHED', ?, 'CLIENT', ?)",
                project.getId(), project.getClient().getId(), project.getClient().getFullName(),
                "Accepted proposal #" + proposal.getId() + " and established Contract #" + contract.getId() + " with locked baseline"
        );
        auditLogService.record(project.getClient(), "PROPOSAL_ACCEPTED", "Contract:" + contract.getId(),
                "Project:" + project.getId() + " awarded to " + proposal.getFreelancer().getEmail());

        return ContractResponse.from(contract);
    }

    @Transactional(readOnly = true)
    public PageResponse<ContractResponse> myContracts(Long userId, UserRole role, int page, int size) {
        var pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        var data = role == UserRole.ADMIN
                ? contractRepo.findAll(pageable)
                : contractRepo.findByClientIdOrFreelancerIdOrderByCreatedAtDesc(userId, userId, pageable);
        return PageResponse.from(data, ContractResponse::from);
    }

    @Transactional(readOnly = true)
    public ContractResponse getById(Long userId, UserRole role, Long contractId) {
        Contract contract = contractRepo.findById(contractId)
                .orElseThrow(() -> new ResourceNotFoundException("Contract not found: " + contractId));
        if (role != UserRole.ADMIN
                && !contract.getClient().getId().equals(userId)
                && !contract.getFreelancer().getId().equals(userId)) {
            throw new ForbiddenException("You do not have access to this contract");
        }
        return ContractResponse.from(contract);
    }

    @Transactional
    public ContractResponse signByFreelancer(Long freelancerId, Long contractId) {
        Contract contract = contractRepo.findById(contractId)
                .orElseThrow(() -> new ResourceNotFoundException("Contract not found: " + contractId));
        if (!contract.getFreelancer().getId().equals(freelancerId)) {
            throw new ForbiddenException("Only the assigned Freelancer can countersign this contract");
        }
        contract.setSignedByFreelancer(true);
        contractRepo.save(contract);
        auditLogService.record(contract.getFreelancer(), "CONTRACT_SIGNED", "Contract:" + contractId,
                "Freelancer countersigned bilateral agreement");
        return ContractResponse.from(contract);
    }
}
