package com.skillbridge.integration.payment;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.exception.UnauthorizedException;
import com.skillbridge.governance.AuditLogService;
import com.skillbridge.integration.payment.PaymentDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class EscrowService {

    private final PaymentProperties properties;
    private final ProjectMilestoneRepository milestoneRepo;
    private final ProjectTransactionRepository txnRepo;
    private final FreelancerProfileRepository freelancerProfileRepo;
    private final WithdrawalRequestRepository withdrawalRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    @Transactional
    public EscrowOrderResponse initiateEscrowOrder(CustomUserPrincipal principal, CreateEscrowOrderRequest req) {
        ProjectMilestone ms = milestoneRepo.findById(req.milestoneId())
                .orElseThrow(() -> new ResourceNotFoundException("Milestone not found: " + req.milestoneId()));
        if (!ms.getProject().getId().equals(req.projectId())) {
            throw new BadRequestException("Milestone does not belong to project " + req.projectId());
        }
        if (!"UNFUNDED".equalsIgnoreCase(ms.getPaymentStatus())) {
            throw new ConflictException("Milestone is already funded or paid (" + ms.getPaymentStatus() + ")");
        }

        String provider = (req.provider() == null || req.provider().isBlank())
                ? properties.getGateway().toUpperCase(Locale.ROOT)
                : req.provider().trim().toUpperCase(Locale.ROOT);
        String ref = "order_SB-" + req.projectId() + "-" + req.milestoneId() + "-"
                + UUID.randomUUID().toString().replace("-", "").substring(0, 10);

        ProjectTransaction txn = txnRepo.save(ProjectTransaction.builder()
                .project(ms.getProject())
                .milestone(ms)
                .payer(userRepo.findById(principal.getId()).orElse(null))
                .payee(ms.getProject().getFreelancer())
                .txnType("ESCROW_DEPOSIT")
                .amount(ms.getBudget())
                .status("PENDING")
                .referenceCode(ref)
                .build());

        auditLogService.record(principal.getId(), principal.getFullName(), principal.getRole().name(),
                "ESCROW_ORDER_CREATED", "Milestone:" + ms.getId(),
                "provider=" + provider + ", amount=" + ms.getBudget() + ", ref=" + ref, null);

        return new EscrowOrderResponse(
                txn.getId(),
                req.projectId(),
                req.milestoneId(),
                provider,
                ref,
                ms.getBudget(),
                ms.getProject().getCurrency() != null ? ms.getProject().getCurrency() : "INR",
                txn.getStatus(),
                "Sandbox order created. Complete checkout or send HMAC-signed webhook to /api/v1/payments/webhooks/"
                        + provider.toLowerCase(Locale.ROOT)
        );
    }

    @Transactional
    public WebhookProcessResponse handleWebhook(String provider, String rawPayload, String signatureHeader) {
        String normProvider = provider.trim().toUpperCase(Locale.ROOT);
        String secret = "CASHFREE".equals(normProvider)
                ? properties.getCashfreeWebhookSecret()
                : properties.getRazorpayWebhookSecret();

        if (!verifyHmacSha256(rawPayload, signatureHeader, secret)) {
            throw new UnauthorizedException("Invalid HMAC-SHA256 webhook signature for " + normProvider);
        }

        JsonNode root = objectMapper.readTree(rawPayload);
        String ref = firstNonBlank(
                root.path("referenceCode").asString(""),
                root.path("orderId").asString(""),
                root.path("payload").path("payment").path("entity").path("order_id").asString("")
        );
        String eventStatus = firstNonBlank(
                root.path("status").asString(""),
                root.path("eventStatus").asString(""),
                root.path("event").asString("")
        ).toUpperCase(Locale.ROOT);

        if (ref.isBlank()) {
            throw new BadRequestException("Webhook payload missing referenceCode/orderId");
        }

        ProjectTransaction txn = txnRepo.findByReferenceCode(ref)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found for referenceCode: " + ref));

        // Strict idempotency: never double-credit on webhook retries
        if ("COMPLETED".equalsIgnoreCase(txn.getStatus())) {
            return new WebhookProcessResponse(normProvider, ref, false, true, "COMPLETED",
                    "Duplicate webhook ignored safely (already COMPLETED)");
        }

        if (eventStatus.contains("CAPTURED") || eventStatus.contains("PAID") || eventStatus.contains("SUCCESS")) {
            txn.setStatus("COMPLETED");
            txnRepo.save(txn);

            ProjectMilestone ms = txn.getMilestone();
            if (ms != null && "UNFUNDED".equalsIgnoreCase(ms.getPaymentStatus())) {
                ms.setPaymentStatus("FUNDED");
                ms.setStatus("FUNDED");
                milestoneRepo.save(ms);

                jdbcTemplate.update(
                        "UPDATE project_budgets SET funded_amount = funded_amount + ?, pending_amount = pending_amount + ? WHERE project_id = ?",
                        ms.getBudget(), ms.getBudget(), txn.getProject().getId());
                jdbcTemplate.update(
                        "UPDATE contracts SET escrow_funded_amount = escrow_funded_amount + ? WHERE project_id = ?",
                        ms.getBudget(), txn.getProject().getId());
            }

            if (txn.getPayee() != null) {
                notificationService.pushProjectNotification(
                        txn.getProject().getId(),
                        txn.getPayee().getId(),
                        txn.getPayee().getRole().name(),
                        "PAYMENT",
                        "Escrow Funded via " + normProvider,
                        "Escrow deposit of " + txn.getAmount() + " confirmed (ref " + ref + ")."
                );
            }
            auditLogService.record(null, normProvider + "_WEBHOOK", "SYSTEM",
                    "ESCROW_WEBHOOK_CAPTURED", "Transaction:" + txn.getId(),
                    "ref=" + ref + ", amount=" + txn.getAmount(), null);

            return new WebhookProcessResponse(normProvider, ref, true, false, "COMPLETED",
                    "Escrow funding confirmed via verified webhook");
        }

        if (eventStatus.contains("FAIL")) {
            txn.setStatus("FAILED");
            txnRepo.save(txn);
            return new WebhookProcessResponse(normProvider, ref, true, false, "FAILED",
                    "Escrow payment failure recorded");
        }

        return new WebhookProcessResponse(normProvider, ref, false, false, txn.getStatus(),
                "Unhandled webhook event status: " + eventStatus);
    }

    @Transactional
    public WithdrawalDto requestWithdrawal(CustomUserPrincipal principal, CreateWithdrawalRequest req) {
        FreelancerProfile profile = freelancerProfileRepo.findByUserId(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Freelancer profile not found"));

        if (profile.getWalletBalance().compareTo(req.amount()) < 0) {
            throw new BadRequestException("Insufficient wallet balance. Available: " + profile.getWalletBalance());
        }

        // Deduct wallet immediately inside the transaction to prevent double-withdrawal races
        profile.setWalletBalance(profile.getWalletBalance().subtract(req.amount()));
        freelancerProfileRepo.save(profile);

        String ref = "WD-SB-" + principal.getId() + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        String masked = sanitizeMask(req.accountMask());
        String currency = (req.currency() == null || req.currency().isBlank()) ? "INR" : req.currency().trim().toUpperCase(Locale.ROOT);

        WithdrawalRequest saved = withdrawalRepo.save(WithdrawalRequest.builder()
                .freelancer(profile.getUser())
                .amount(req.amount())
                .currency(currency)
                .payoutMethod(req.payoutMethod().trim())
                .accountMask(masked)
                .referenceCode(ref)
                .status(WithdrawalStatus.PENDING)
                .build());

        auditLogService.record(principal.getId(), principal.getFullName(), principal.getRole().name(),
                "WITHDRAWAL_REQUESTED", "Withdrawal:" + saved.getId(),
                "amount=" + req.amount() + ", ref=" + ref, null);
        return WithdrawalDto.from(saved);
    }

    @Transactional(readOnly = true)
    public java.util.List<WithdrawalDto> listMyWithdrawals(Long freelancerId) {
        return withdrawalRepo.findByFreelancerIdOrderByRequestedAtDescIdDesc(freelancerId).stream()
                .map(WithdrawalDto::from).toList();
    }

    @Transactional(readOnly = true)
    public java.util.List<WithdrawalDto> listAllWithdrawals() {
        return withdrawalRepo.findAllByOrderByRequestedAtDescIdDesc().stream()
                .map(WithdrawalDto::from).toList();
    }

    @Transactional
    public WithdrawalDto processWithdrawal(
            Long withdrawalId,
            CustomUserPrincipal adminPrincipal,
            UpdateWithdrawalStatusRequest req
    ) {
        WithdrawalRequest w = withdrawalRepo.findById(withdrawalId)
                .orElseThrow(() -> new ResourceNotFoundException("Withdrawal not found: " + withdrawalId));
        if (w.getStatus() == WithdrawalStatus.COMPLETED || w.getStatus() == WithdrawalStatus.FAILED) {
            throw new ConflictException("Withdrawal is already finalized (" + w.getStatus() + ")");
        }

        WithdrawalStatus next;
        try {
            next = WithdrawalStatus.valueOf(req.status().trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Unsupported withdrawal status: " + req.status());
        }

        w.setStatus(next);
        if (next == WithdrawalStatus.COMPLETED || next == WithdrawalStatus.FAILED) {
            w.setProcessedAt(Instant.now());
        }
        // Refund wallet atomically if payout fails
        if (next == WithdrawalStatus.FAILED) {
            jdbcTemplate.update(
                    "UPDATE freelancer_profiles SET wallet_balance = wallet_balance + ? WHERE user_id = ?",
                    w.getAmount(), w.getFreelancer().getId());
        }

        WithdrawalRequest saved = withdrawalRepo.save(w);
        auditLogService.record(adminPrincipal.getId(), adminPrincipal.getFullName(), adminPrincipal.getRole().name(),
                "WITHDRAWAL_" + next.name(), "Withdrawal:" + saved.getId(),
                "amount=" + saved.getAmount() + ", ref=" + saved.getReferenceCode(), null);
        return WithdrawalDto.from(saved);
    }

    public static String computeHmacSha256Hex(String payload, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] digest = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (Exception ex) {
            throw new IllegalStateException("HMAC-SHA256 computation failed", ex);
        }
    }

    private boolean verifyHmacSha256(String payload, String signatureHeader, String secret) {
        if (signatureHeader == null || signatureHeader.isBlank() || secret == null || secret.isBlank()) {
            return false;
        }
        String expected = computeHmacSha256Hex(payload, secret);
        return MessageDigest.isEqual(
                expected.toLowerCase(Locale.ROOT).getBytes(StandardCharsets.UTF_8),
                signatureHeader.trim().toLowerCase(Locale.ROOT).getBytes(StandardCharsets.UTF_8)
        );
    }

    private String sanitizeMask(String raw) {
        String trimmed = raw.trim();
        if (trimmed.length() <= 4) return "XXXX-" + trimmed;
        return "XXXX-" + trimmed.substring(trimmed.length() - 4);
    }

    private String firstNonBlank(String... candidates) {
        for (String c : candidates) {
            if (c != null && !c.isBlank()) return c.trim();
        }
        return "";
    }
}
