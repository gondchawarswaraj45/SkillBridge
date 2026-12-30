package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.RiskResourceDtos.*;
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
import java.util.Map;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/monitoring")
@RequiredArgsConstructor
@Tag(name = "Risks, Issues & Resources", description = "Risk register, active issues, team members & workload utilization")
public class RiskResourceController {

    private final RiskResourceService service;

    @GetMapping("/risks")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    public ResponseEntity<ApiResponse<RiskOverviewResponse>> getRiskOverview(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(service.getRiskOverview(projectId)));
    }

    @PostMapping("/risks")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<RiskDto>> createRisk(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateRiskRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(service.createRisk(projectId, principal, req), "Risk registered"));
    }

    @PutMapping("/risks/{riskId}/status")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<RiskDto>> updateRiskStatus(
            @PathVariable Long projectId,
            @PathVariable Long riskId,
            @Valid @RequestBody UpdateStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(service.updateRiskStatus(projectId, riskId, req), "Risk updated"));
    }

    @PostMapping("/issues")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<IssueDto>> reportIssue(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateIssueRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(service.reportIssue(projectId, principal, req), "Issue reported"));
    }

    @PutMapping("/issues/{issueId}/status")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<IssueDto>> updateIssueStatus(
            @PathVariable Long projectId,
            @PathVariable Long issueId,
            @Valid @RequestBody UpdateStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(service.updateIssueStatus(projectId, issueId, req), "Issue updated"));
    }

    @GetMapping("/resources")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List team resources with live allocated hours and utilization %")
    public ResponseEntity<ApiResponse<List<ResourceUtilizationDto>>> listResources(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(service.listResources(projectId)));
    }

    @PostMapping("/resources")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<ResourceUtilizationDto>> addResource(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateResourceRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(service.addResource(projectId, req), "Resource added"));
    }

    @PostMapping("/resources/assign")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> assignTask(
            @PathVariable Long projectId,
            @Valid @RequestBody AssignTaskRequest req
    ) {
        service.assignTask(projectId, req);
        return ResponseEntity.ok(ApiResponse.success(Map.of("assigned", true), "Task assigned to resource"));
    }
}
