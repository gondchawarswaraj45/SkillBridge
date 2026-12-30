package com.skillbridge.monitoring;

import com.skillbridge.entity.ProjectBaseline;
import com.skillbridge.entity.ProjectChangeApproval;
import com.skillbridge.entity.ProjectChangeRequest;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class BaselineChangeDtos {
    private BaselineChangeDtos() {}

    public record CreateChangeRequestPayload(
            @NotBlank @Size(max = 180) String title,
            @NotBlank @Size(max = 40) String category,
            @NotBlank String description,
            String reason,
            String originalRequirement,
            String proposedChange,
            @DecimalMin("0.0") BigDecimal additionalCost,
            @Min(0) Integer additionalDays,
            String milestoneImpact
    ) {}

    public record DecideChangeRequestPayload(
            @NotNull Boolean approved,
            String notes
    ) {}

    public record BaselineResponse(
            Long id,
            Long projectId,
            Long contractId,
            String originalDescription,
            String agreedScope,
            String originalFeaturesJson,
            int originalTaskCount,
            BigDecimal originalContractAmount,
            BigDecimal revisedContractAmount,
            String originalMilestonesJson,
            LocalDate startDate,
            LocalDate originalDeadline,
            LocalDate revisedDeadline,
            String agreedDeliverablesJson,
            String qualityRequirements,
            String testingRequirements,
            String paymentTerms,
            String contractTerms,
            Instant establishedAt
    ) {
        public static BaselineResponse from(ProjectBaseline b) {
            return new BaselineResponse(
                    b.getId(), b.getProject().getId(),
                    b.getContract() != null ? b.getContract().getId() : null,
                    b.getOriginalDescription(), b.getAgreedScope(), b.getOriginalFeaturesJson(),
                    b.getOriginalTaskCount(), b.getOriginalContractAmount(), b.getRevisedContractAmount(),
                    b.getOriginalMilestonesJson(), b.getStartDate(), b.getOriginalDeadline(),
                    b.getRevisedDeadline(), b.getAgreedDeliverablesJson(), b.getQualityRequirements(),
                    b.getTestingRequirements(), b.getPaymentTerms(), b.getContractTerms(),
                    b.getEstablishedAt()
            );
        }
    }

    public record ChangeApprovalDto(
            Long id,
            String approverRole,
            String approverName,
            boolean approved,
            String notes,
            Instant decidedAt
    ) {
        public static ChangeApprovalDto from(ProjectChangeApproval a) {
            return new ChangeApprovalDto(
                    a.getId(), a.getApproverRole(), a.getApproverName(),
                    a.isApproved(), a.getNotes(), a.getDecidedAt()
            );
        }
    }

    public record ChangeRequestResponse(
            Long id,
            Long projectId,
            String title,
            String category,
            String description,
            String reason,
            String originalRequirement,
            String proposedChange,
            BigDecimal additionalCost,
            int additionalDays,
            String milestoneImpact,
            String requestedByRole,
            String requestedByName,
            String status,
            Instant createdAt,
            List<ChangeApprovalDto> approvals
    ) {
        public static ChangeRequestResponse from(ProjectChangeRequest cr, List<ProjectChangeApproval> approvals) {
            return new ChangeRequestResponse(
                    cr.getId(), cr.getProject().getId(), cr.getTitle(), cr.getCategory(),
                    cr.getDescription(), cr.getReason(), cr.getOriginalRequirement(), cr.getProposedChange(),
                    cr.getAdditionalCost(), cr.getAdditionalDays(), cr.getMilestoneImpact(),
                    cr.getRequestedByRole(), cr.getRequestedByName(), cr.getStatus(), cr.getCreatedAt(),
                    approvals.stream().map(ChangeApprovalDto::from).toList()
            );
        }
    }
}
