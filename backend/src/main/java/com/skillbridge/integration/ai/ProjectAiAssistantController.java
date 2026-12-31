package com.skillbridge.integration.ai;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.integration.ai.ProjectAiDtos.*;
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
@RequestMapping("/api/v1/projects/{projectId}/monitoring/ai")
@RequiredArgsConstructor
@Tag(name = "AI Project Monitoring Assistant", description = "Grounded read-only monitoring Q&A assistant & persisted Daily/Weekly/Monthly AI reports")
public class ProjectAiAssistantController {

    private final ProjectAiAssistantService assistantService;

    @PostMapping("/chat")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Ask grounded AI assistant about live schedule, budget, tasks, features, QA, risks & EVM")
    public ResponseEntity<ApiResponse<MonitoringAiResponse>> chat(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody MonitoringAiQueryRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                assistantService.askAssistant(projectId, principal, req),
                "Grounded AI monitoring analysis synthesized"));
    }

    @PostMapping("/query")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Legacy alias for /chat — replaces final monitoring skeleton route")
    public ResponseEntity<ApiResponse<MonitoringAiResponse>> query(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody MonitoringAiQueryRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                assistantService.askAssistant(projectId, principal, req),
                "Grounded AI monitoring analysis synthesized"));
    }

    @PostMapping("/reports")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Generate and persist a Daily, Weekly, or Monthly Markdown monitoring report (participant only)")
    public ResponseEntity<ApiResponse<ProjectReportDto>> generateReport(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody GenerateReportRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(assistantService.generateReport(projectId, principal, req),
                        "AI monitoring report generated and saved"));
    }

    @GetMapping("/reports")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List persisted AI project reports optionally filtered by DAILY/WEEKLY/MONTHLY")
    public ResponseEntity<ApiResponse<List<ProjectReportDto>>> listReports(
            @PathVariable Long projectId,
            @RequestParam(required = false) String period
    ) {
        return ResponseEntity.ok(ApiResponse.success(assistantService.listReports(projectId, period)));
    }
}
