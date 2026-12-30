package com.skillbridge.marketplace;

import com.skillbridge.entity.Proposal;
import com.skillbridge.entity.ProposalStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;

public final class ProposalDtos {
    private ProposalDtos() {}

    public record SubmitProposalRequest(
            @NotBlank String coverLetter,
            @NotNull @DecimalMin("1.0") BigDecimal proposedBudget,
            @NotNull @Min(1) Integer estimatedDurationDays
    ) {}

    public record ProposalResponse(
            Long id,
            Long projectId,
            String projectTitle,
            Long freelancerId,
            String freelancerName,
            String coverLetter,
            BigDecimal proposedBudget,
            int estimatedDurationDays,
            Integer aiMatchScore,
            ProposalStatus status,
            Instant submittedAt,
            Instant updatedAt
    ) {
        public static ProposalResponse from(Proposal p) {
            return new ProposalResponse(
                    p.getId(),
                    p.getProject().getId(),
                    p.getProject().getTitle(),
                    p.getFreelancer().getId(),
                    p.getFreelancer().getFullName(),
                    p.getCoverLetter(),
                    p.getProposedBudget(),
                    p.getEstimatedDurationDays(),
                    p.getAiMatchScore(),
                    p.getStatus(),
                    p.getSubmittedAt(),
                    p.getUpdatedAt()
            );
        }
    }
}
