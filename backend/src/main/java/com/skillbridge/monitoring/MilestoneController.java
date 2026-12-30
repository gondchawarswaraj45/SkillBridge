package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.MilestoneDtos.*;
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
@RequestMapping("/api/v1/projects/{projectId}/monitoring/milestones")
@RequiredArgsConstructor
@Tag(name = "Milestone Monitoring & Escrow", description = "Milestone funding, submissions, revisions & idempotent escrow release")
public class MilestoneController {

    private final MilestoneService milestoneService;

    @GetMapping
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    public ResponseEntity<ApiResponse<List<MilestoneResponse>>> list(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(milestoneService.list(projectId)));
    }

    @PostMapping
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    public ResponseEntity<ApiResponse<MilestoneResponse>> create(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateMilestoneRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(milestoneService.create(projectId, req), "Milestone added"));
    }

    @PostMapping("/{msId}/fund")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    @Operation(summary = "Fund milestone into escrow (owning Client only; prevents duplicate funding)")
    public ResponseEntity<ApiResponse<MilestoneResponse>> fund(
            @PathVariable Long projectId,
            @PathVariable Long msId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(milestoneService.fund(projectId, msId, principal), "Milestone funded"));
    }

    @PostMapping("/{msId}/submit")
    @PreAuthorize("@projectAccess.canWorkAsFreelancer(#projectId, authentication)")
    @Operation(summary = "Submit deliverable bundle for funded milestone (Freelancer only)")
    public ResponseEntity<ApiResponse<MilestoneResponse>> submit(
            @PathVariable Long projectId,
            @PathVariable Long msId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody SubmitMilestoneRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(milestoneService.submit(projectId, msId, principal, req), "Milestone submitted"));
    }

    @PostMapping("/{msId}/request-revision")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    public ResponseEntity<ApiResponse<MilestoneResponse>> requestRevision(
            @PathVariable Long projectId,
            @PathVariable Long msId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody MilestoneRevisionRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                milestoneService.requestRevision(projectId, msId, principal, req), "Revision requested"));
    }

    @PostMapping("/{msId}/approve")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    @Operation(summary = "Approve milestone and release escrow payment (owning Client only; idempotent)")
    public ResponseEntity<ApiResponse<MilestoneResponse>> approve(
            @PathVariable Long projectId,
            @PathVariable Long msId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                milestoneService.approveAndRelease(projectId, msId, principal), "Milestone approved and payment released"));
    }
}
