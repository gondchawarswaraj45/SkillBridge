package com.skillbridge.governance;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.governance.GovernanceDtos.*;
import com.skillbridge.monitoring.EvmCalculationService;
import com.skillbridge.monitoring.MonitoringPerformanceDtos.MonitoringDashboardResponse;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin Governance & Analytics", description = "Platform oversight, disputes, review/scam moderation, support desk, AI logs & analytics (ADMIN only)")
public class AdminGovernanceController {

    private final GovernanceService governanceService;
    private final EvmCalculationService evmService;

    @GetMapping("/analytics")
    @Operation(summary = "Platform-wide KPIs across users, projects, escrow, disputes, scam reports, tickets & AI logs")
    public ResponseEntity<ApiResponse<AdminAnalyticsResponse>> analytics() {
        return ResponseEntity.ok(ApiResponse.success(governanceService.getAnalytics()));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<PageResponse<AdminUserSummaryDto>>> listUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listUsers(page, size)));
    }

    @PutMapping("/users/{userId}/status")
    public ResponseEntity<ApiResponse<AdminUserSummaryDto>> updateUserStatus(
            @PathVariable Long userId,
            @AuthenticationPrincipal CustomUserPrincipal admin,
            @Valid @RequestBody UpdateUserStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                governanceService.updateUserStatus(userId, admin, req), "User status updated"));
    }

    @GetMapping("/projects")
    public ResponseEntity<ApiResponse<List<AdminProjectSummaryDto>>> listProjects() {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listAllProjects()));
    }

    @GetMapping("/projects/{projectId}/monitoring")
    @Operation(summary = "Read-only Admin monitoring oversight for any project")
    public ResponseEntity<ApiResponse<MonitoringDashboardResponse>> monitorProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(evmService.getDashboard(projectId, "ADMIN")));
    }

    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<List<ReviewDto>>> listReviews() {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listAllReviews()));
    }

    @PutMapping("/reviews/{reviewId}/moderate")
    public ResponseEntity<ApiResponse<ReviewDto>> moderateReview(
            @PathVariable Long reviewId,
            @AuthenticationPrincipal CustomUserPrincipal admin,
            @Valid @RequestBody ModerateReviewRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                governanceService.moderateReview(reviewId, admin, req), "Review moderated"));
    }

    @GetMapping("/disputes")
    public ResponseEntity<ApiResponse<List<DisputeDto>>> listDisputes() {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listAllDisputes()));
    }

    @PutMapping("/disputes/{disputeId}/resolve")
    public ResponseEntity<ApiResponse<DisputeDto>> resolveDispute(
            @PathVariable Long disputeId,
            @AuthenticationPrincipal CustomUserPrincipal admin,
            @Valid @RequestBody ResolveDisputeRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                governanceService.resolveDispute(disputeId, admin, req), "Dispute resolved"));
    }

    @GetMapping("/scam-reports")
    public ResponseEntity<ApiResponse<List<ScamReportDto>>> listScamReports() {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listAllScamReports()));
    }

    @PutMapping("/scam-reports/{reportId}/status")
    public ResponseEntity<ApiResponse<ScamReportDto>> updateScamReport(
            @PathVariable Long reportId,
            @AuthenticationPrincipal CustomUserPrincipal admin,
            @Valid @RequestBody UpdateScamReportRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                governanceService.updateScamReport(reportId, admin, req), "Scam report updated"));
    }

    @GetMapping("/support-tickets")
    public ResponseEntity<ApiResponse<List<SupportTicketDto>>> listTickets() {
        return ResponseEntity.ok(ApiResponse.success(governanceService.listAllTickets()));
    }

    @PutMapping("/support-tickets/{ticketId}/status")
    public ResponseEntity<ApiResponse<SupportTicketDto>> updateTicket(
            @PathVariable Long ticketId,
            @AuthenticationPrincipal CustomUserPrincipal admin,
            @Valid @RequestBody UpdateTicketStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                governanceService.updateTicketStatus(ticketId, admin, req), "Support ticket updated"));
    }

    @GetMapping("/audit-logs")
    public ResponseEntity<ApiResponse<PageResponse<AuditLogDto>>> auditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(governanceService.getAuditLogs(page, size)));
    }

    @GetMapping("/ai-logs")
    public ResponseEntity<ApiResponse<PageResponse<AuditLogDto>>> aiLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(governanceService.getAiLogs(page, size)));
    }
}
