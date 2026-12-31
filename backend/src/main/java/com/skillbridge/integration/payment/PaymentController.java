package com.skillbridge.integration.payment;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.integration.payment.PaymentDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Tag(name = "Escrow, Webhooks & Withdrawals", description = "Razorpay/Cashfree sandbox orders, HMAC-SHA256 idempotent webhooks & Freelancer payouts")
public class PaymentController {

    private final EscrowService escrowService;

    @PostMapping("/escrow/order")
    @PreAuthorize("@projectAccess.canManageAsClient(#req.projectId(), authentication)")
    @Operation(summary = "Create sandbox escrow checkout order for an unfunded milestone (owning Client only)")
    public ResponseEntity<ApiResponse<EscrowOrderResponse>> createOrder(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateEscrowOrderRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(escrowService.initiateEscrowOrder(principal, req), "Escrow order initiated"));
    }

    @PostMapping("/webhooks/razorpay")
    @Operation(summary = "Idempotent Razorpay webhook verified by HMAC-SHA256 X-Razorpay-Signature header")
    public ResponseEntity<ApiResponse<WebhookProcessResponse>> razorpayWebhook(
            @RequestBody String rawPayload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                escrowService.handleWebhook("RAZORPAY", rawPayload, signature)));
    }

    @PostMapping("/webhooks/cashfree")
    @Operation(summary = "Idempotent Cashfree webhook verified by HMAC-SHA256 X-Webhook-Signature header")
    public ResponseEntity<ApiResponse<WebhookProcessResponse>> cashfreeWebhook(
            @RequestBody String rawPayload,
            @RequestHeader(value = "X-Webhook-Signature", required = false) String signature
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                escrowService.handleWebhook("CASHFREE", rawPayload, signature)));
    }

    @PostMapping("/withdrawals")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Request wallet withdrawal to masked payout account (Freelancer only)")
    public ResponseEntity<ApiResponse<WithdrawalDto>> requestWithdrawal(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateWithdrawalRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(escrowService.requestWithdrawal(principal, req), "Withdrawal requested"));
    }

    @GetMapping("/withdrawals/me")
    @PreAuthorize("hasRole('FREELANCER')")
    public ResponseEntity<ApiResponse<List<WithdrawalDto>>> myWithdrawals(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(escrowService.listMyWithdrawals(principal.getId())));
    }

    @GetMapping("/withdrawals")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<WithdrawalDto>>> allWithdrawals() {
        return ResponseEntity.ok(ApiResponse.success(escrowService.listAllWithdrawals()));
    }

    @PutMapping("/withdrawals/{withdrawalId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Advance withdrawal payout status (FAILED refunds Freelancer wallet atomically)")
    public ResponseEntity<ApiResponse<WithdrawalDto>> processWithdrawal(
            @PathVariable Long withdrawalId,
            @AuthenticationPrincipal CustomUserPrincipal admin,
            @Valid @RequestBody UpdateWithdrawalStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                escrowService.processWithdrawal(withdrawalId, admin, req), "Withdrawal status updated"));
    }
}
