package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.TimeLogDtos.*;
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

@RestController
@RequestMapping("/api/v1/projects/{projectId}/monitoring/time")
@RequiredArgsConstructor
@Tag(name = "Time & Schedule Monitoring", description = "Time logs, task actual hours rollover, daily summaries & schedule variance")
public class TimeLogController {

    private final TimeLogService timeLogService;

    @GetMapping
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Get time tracking logs, totals, daily hours, and schedule metrics")
    public ResponseEntity<ApiResponse<TimeSummaryResponse>> getSummary(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(timeLogService.getSummary(projectId)));
    }

    @PostMapping
    @PreAuthorize("@projectAccess.canWorkAsFreelancer(#projectId, authentication)")
    @Operation(summary = "Record a task time log entry (assigned Freelancer only)")
    public ResponseEntity<ApiResponse<TimeLogResponse>> logTime(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody LogTimeRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(timeLogService.logTime(projectId, principal, req), "Time log recorded"));
    }

    @PostMapping("/{logId}/approve")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    @Operation(summary = "Approve or reject a time log entry (owning Client only)")
    public ResponseEntity<ApiResponse<TimeLogResponse>> approveLog(
            @PathVariable Long projectId,
            @PathVariable Long logId,
            @Valid @RequestBody ApproveTimeLogRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(timeLogService.approveLog(projectId, logId, req), "Time log updated"));
    }
}
