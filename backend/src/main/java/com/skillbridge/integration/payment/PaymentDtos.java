package com.skillbridge.integration.payment;

import com.skillbridge.entity.WithdrawalRequest;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;

public final class PaymentDtos {

    private PaymentDtos() {}

    public record CreateEscrowOrderRequest(
            @NotNull Long projectId,
            @NotNull Long milestoneId,
            String provider
    ) {}

    public record EscrowOrderResponse(
            Long transactionId,
            Long projectId,
            Long milestoneId,
            String provider,
            String referenceCode,
            BigDecimal amount,
            String currency,
            String status,
            String checkoutNote
    ) {}

    public record WebhookProcessResponse(
            String provider,
            String referenceCode,
            boolean processed,
            boolean idempotentReplay,
            String status,
            String message
    ) {}

    public record CreateWithdrawalRequest(
            @NotNull @DecimalMin("100.00") BigDecimal amount,
            @NotBlank @Size(max = 60) String payoutMethod,
            @NotBlank @Size(max = 60) String accountMask,
            String currency
    ) {}

    public record UpdateWithdrawalStatusRequest(
            @NotBlank String status
    ) {}

    public record WithdrawalDto(
            Long id,
            Long freelancerId,
            String freelancerName,
            BigDecimal amount,
            String currency,
            String payoutMethod,
            String accountMask,
            String referenceCode,
            String status,
            Instant requestedAt,
            Instant processedAt
    ) {
        public static WithdrawalDto from(WithdrawalRequest w) {
            return new WithdrawalDto(
                    w.getId(),
                    w.getFreelancer().getId(),
                    w.getFreelancer().getFullName(),
                    w.getAmount(),
                    w.getCurrency(),
                    w.getPayoutMethod(),
                    w.getAccountMask(),
                    w.getReferenceCode(),
                    w.getStatus().name(),
                    w.getRequestedAt(),
                    w.getProcessedAt()
            );
        }
    }
}
