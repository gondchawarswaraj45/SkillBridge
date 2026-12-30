package com.skillbridge.marketplace;

import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.governance.AuditLogService;
import com.skillbridge.marketplace.ProposalDtos.*;
import com.skillbridge.repository.ProjectRepository;
import com.skillbridge.repository.ProposalRepository;
import com.skillbridge.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProposalService {

    private final ProposalRepository proposalRepo;
    private final ProjectRepository projectRepo;
    private final UserRepository userRepo;
    private final AuditLogService auditLogService;

    @Transactional
    public ProposalResponse submit(Long freelancerId, Long projectId, SubmitProposalRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        if (project.getStatus() != ProjectStatus.OPEN) {
            throw new BadRequestException("Proposals can only be submitted to OPEN projects");
        }
        if (project.getClient().getId().equals(freelancerId)) {
            throw new ForbiddenException("Clients cannot bid on their own project");
        }
        if (proposalRepo.existsByProjectIdAndFreelancerId(projectId, freelancerId)) {
            throw new ConflictException("You have already submitted a proposal for this project");
        }

        User freelancer = userRepo.findById(freelancerId)
                .orElseThrow(() -> new ResourceNotFoundException("Freelancer not found"));
        Proposal saved = proposalRepo.save(Proposal.builder()
                .project(project)
                .freelancer(freelancer)
                .coverLetter(req.coverLetter().trim())
                .proposedBudget(req.proposedBudget())
                .estimatedDurationDays(req.estimatedDurationDays())
                .aiMatchScore(0)
                .status(ProposalStatus.SUBMITTED)
                .build());
        auditLogService.record(freelancer, "PROPOSAL_SUBMITTED", "Proposal:" + saved.getId(), "Project:" + projectId);
        return ProposalResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ProposalResponse> listForProject(Long clientId, UserRole role, Long projectId) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        if (role != UserRole.ADMIN && !project.getClient().getId().equals(clientId)) {
            throw new ForbiddenException("Only the owning Client or Admin may view all proposals for this project");
        }
        return proposalRepo.findByProjectIdOrderBySubmittedAtDesc(projectId).stream()
                .map(ProposalResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<ProposalResponse> myProposals(Long freelancerId, int page, int size) {
        var pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        return PageResponse.from(proposalRepo.findByFreelancerIdOrderBySubmittedAtDesc(freelancerId, pageable),
                ProposalResponse::from);
    }

    @Transactional
    public ProposalResponse updateStatusByClient(Long clientId, Long proposalId, ProposalStatus target) {
        if (target != ProposalStatus.SHORTLISTED && target != ProposalStatus.REJECTED) {
            throw new BadRequestException("Use /accept endpoint to accept a proposal into a contract");
        }
        Proposal proposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new ResourceNotFoundException("Proposal not found: " + proposalId));
        if (!proposal.getProject().getClient().getId().equals(clientId)) {
            throw new ForbiddenException("Only the owning Client can shortlist or reject this proposal");
        }
        if (proposal.getStatus() == ProposalStatus.ACCEPTED || proposal.getStatus() == ProposalStatus.WITHDRAWN) {
            throw new BadRequestException("Cannot change status of an accepted or withdrawn proposal");
        }
        proposal.setStatus(target);
        return ProposalResponse.from(proposalRepo.save(proposal));
    }

    @Transactional
    public ProposalResponse withdraw(Long freelancerId, Long proposalId) {
        Proposal proposal = proposalRepo.findById(proposalId)
                .orElseThrow(() -> new ResourceNotFoundException("Proposal not found: " + proposalId));
        if (!proposal.getFreelancer().getId().equals(freelancerId)) {
            throw new ForbiddenException("You can only withdraw your own proposal");
        }
        if (proposal.getStatus() == ProposalStatus.ACCEPTED) {
            throw new BadRequestException("Cannot withdraw an already accepted proposal");
        }
        proposal.setStatus(ProposalStatus.WITHDRAWN);
        return ProposalResponse.from(proposalRepo.save(proposal));
    }
}
