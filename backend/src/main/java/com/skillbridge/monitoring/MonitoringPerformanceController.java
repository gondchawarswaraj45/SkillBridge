package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.MonitoringPerformanceDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/monitoring")
@RequiredArgsConstructor
@Tag(name = "Monitoring Dashboard & EVM Performance", description = "Live monitoring dashboard, Earned Value Management (PV/EV/AC/SV/CV/SPI/CPI) & health snapshots")
public class MonitoringPerformanceController {

    private final EvmCalculationService evmService;

    @GetMapping
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Get live project monitoring dashboard computed from tasks, features, milestones, QA, risks & EVM")
    public ResponseEntity<ApiResponse<MonitoringDashboardResponse>> getDashboard(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                evmService.getDashboard(projectId, principal.getRole().name()),
                "Project monitoring dashboard computed"
        ));
    }

    @GetMapping("/performance")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Get Earned Value Management (PV/EV/AC/SV/CV/SPI/CPI/EAC) and health snapshot trend")
    public ResponseEntity<ApiResponse<EvmPerformanceResponse>> getPerformance(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(evmService.getPerformance(projectId)));
    }

    @GetMapping("/snapshots")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List historical health & EVM snapshots newest first")
    public ResponseEntity<ApiResponse<List<HealthSnapshotDto>>> listSnapshots(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(evmService.listSnapshots(projectId)));
    }

    @PostMapping("/snapshots")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Capture and persist an immutable point-in-time health snapshot (participant only)")
    public ResponseEntity<ApiResponse<HealthSnapshotDto>> captureSnapshot(@PathVariable Long projectId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(evmService.captureSnapshot(projectId), "Project health snapshot captured"));
    }
}
