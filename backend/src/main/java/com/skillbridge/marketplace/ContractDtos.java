package com.skillbridge.marketplace;

import com.skillbridge.entity.Contract;
import com.skillbridge.entity.ContractModel;
import com.skillbridge.entity.ContractStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public final class ContractDtos {
    private ContractDtos() {}

    public record ContractResponse(
            Long id,
            Long projectId,
            String projectTitle,
            Long proposalId,
            Long clientId,
            String clientName,
            Long freelancerId,
            String freelancerName,
            ContractModel contractType,
            BigDecimal totalAmount,
            BigDecimal escrowFundedAmount,
            ContractStatus status,
            boolean signedByClient,
            boolean signedByFreelancer,
            LocalDate startDate,
            LocalDate endDate,
            Instant createdAt
    ) {
        public static ContractResponse from(Contract c) {
            return new ContractResponse(
                    c.getId(),
                    c.getProject().getId(),
                    c.getProject().getTitle(),
                    c.getProposal() != null ? c.getProposal().getId() : null,
                    c.getClient().getId(),
                    c.getClient().getFullName(),
                    c.getFreelancer().getId(),
                    c.getFreelancer().getFullName(),
                    c.getContractType(),
                    c.getTotalAmount(),
                    c.getEscrowFundedAmount(),
                    c.getStatus(),
                    c.isSignedByClient(),
                    c.isSignedByFreelancer(),
                    c.getStartDate(),
                    c.getEndDate(),
                    c.getCreatedAt()
            );
        }
    }
}
