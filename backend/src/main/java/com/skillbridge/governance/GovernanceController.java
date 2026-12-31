package com.skillbridge.governance;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.governance.GovernanceDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Trust, Safety & Governance", description = "Reviews, disputes, scam reports & support tickets for Clients and Freelancers")
public class GovernanceController {

    private final GovernanceService governanceService;

    @PostMapping("/reviews")
    public ResponseEntity<ApiResponse<ReviewDto>> createReview(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateReviewRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(governanceService.createReview(principal, req), "Review submitted"));
    }

    @GetMapping("/reviews/users/{userId}")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> listUserReviews(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listPublishedReviewsForUser(userId)));
    }

    @PostMapping("/disputes")
    public ResponseEntity<ApiResponse<DisputeDto>> openDispute(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody OpenDisputeRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(governanceService.openDispute(principal, req), "Dispute opened"));
    }

    @GetMapping("/disputes/me")
    public ResponseEntity<ApiResponse<List<DisputeDto>>> myDisputes(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listMyDisputes(principal.getId())));
    }

    @PostMapping("/scam-reports")
    public ResponseEntity<ApiResponse<ScamReportDto>> fileScamReport(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateScamReportRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(governanceService.fileScamReport(principal, req), "Scam report filed"));
    }

    @GetMapping("/scam-reports/me")
    public ResponseEntity<ApiResponse<List<ScamReportDto>>> myScamReports(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listMyScamReports(principal.getId())));
    }

    @PostMapping("/support-tickets")
    public ResponseEntity<ApiResponse<SupportTicketDto>> createTicket(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateTicketRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(governanceService.createTicket(principal, req), "Support ticket created"));
    }

    @GetMapping("/support-tickets/me")
    public ResponseEntity<ApiResponse<List<SupportTicketDto>>> myTickets(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listMyTickets(principal.getId())));
    }
}
