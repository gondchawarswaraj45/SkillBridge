package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.monitoring.DeliverableActivityDtos.*;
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
@RequestMapping("/api/v1/projects/{projectId}/monitoring")
@RequiredArgsConstructor
@Tag(name = "Deliverables, Activity & Approvals", description = "Versioned immutable deliverables, activity feed & approval ledger")
public class DeliverableActivityController {

    private final DeliverableActivityService service;

    @GetMapping("/deliverables")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List project deliverables with full immutable version history")
    public ResponseEntity<ApiResponse<List<DeliverableDto>>> listDeliverables(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(service.listDeliverables(projectId)));
    }

    @GetMapping("/deliverables/{deliverableId}")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    public ResponseEntity<ApiResponse<DeliverableDto>> getDeliverable(
            @PathVariable Long projectId,
            @PathVariable Long deliverableId
    ) {
        return ResponseEntity.ok(ApiResponse.success(service.getDeliverable(projectId, deliverableId)));
    }

    @PostMapping("/deliverables")
    @PreAuthorize("@projectAccess.canWorkAsFreelancer(#projectId, authentication)")
    @Operation(summary = "Create deliverable module with initial version (assigned Freelancer only)")
    public ResponseEntity<ApiResponse<DeliverableDto>> createDeliverable(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateDeliverableRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(service.createDeliverable(projectId, principal, req), "Deliverable created"));
    }

    @PostMapping("/deliverables/{deliverableId}/versions")
    @PreAuthorize("@projectAccess.canWorkAsFreelancer(#projectId, authentication)")
    @Operation(summary = "Append new immutable deliverable version without overwriting history (Freelancer only)")
    public ResponseEntity<ApiResponse<DeliverableDto>> uploadVersion(
            @PathVariable Long projectId,
            @PathVariable Long deliverableId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody UploadVersionRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(service.uploadVersion(projectId, deliverableId, principal, req),
                        "New deliverable version uploaded"));
    }

    @PostMapping("/deliverables/{deliverableId}/review")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    @Operation(summary = "Approve or request revision on a deliverable version (owning Client only)")
    public ResponseEntity<ApiResponse<DeliverableDto>> reviewDeliverable(
            @PathVariable Long projectId,
            @PathVariable Long deliverableId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ReviewDeliverableRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                service.reviewDeliverable(projectId, deliverableId, principal, req),
                "Deliverable review recorded in approval ledger"));
    }

    @PostMapping("/deliverables/{deliverableId}/approve")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    @Operation(summary = "Approve deliverable version and lock permanently in history (owning Client only)")
    public ResponseEntity<ApiResponse<DeliverableDto>> approveDeliverable(
            @PathVariable Long projectId,
            @PathVariable Long deliverableId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestBody(required = false) ApproveDeliverableRequest req
    ) {
        String notes = req != null ? req.notes() : null;
        Long versionId = req != null ? req.versionId() : null;
        return ResponseEntity.ok(ApiResponse.success(
                service.reviewDeliverable(projectId, deliverableId, principal,
                        new ReviewDeliverableRequest("APPROVED", notes, versionId)),
                "Deliverable version approved and locked in history"));
    }

    @GetMapping("/deliverables/{deliverableId}/compare")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Compare two versions of a deliverable")
    public ResponseEntity<ApiResponse<VersionCompareResponse>> compareVersions(
            @PathVariable Long projectId,
            @PathVariable Long deliverableId,
            @RequestParam Long baseVersionId,
            @RequestParam Long targetVersionId
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                service.compareVersions(projectId, deliverableId, baseVersionId, targetVersionId)));
    }

    @GetMapping("/activity")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Get paginated chronological project activity feed")
    public ResponseEntity<ApiResponse<PageResponse<ActivityDto>>> getActivities(
            @PathVariable Long projectId,
            @RequestParam(required = false) String kind,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(service.getActivities(projectId, kind, page, size)));
    }

    @PostMapping("/activity")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Log announcement, decision, or communication activity (participant only)")
    public ResponseEntity<ApiResponse<ActivityDto>> logActivity(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateActivityRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(service.logManualActivity(projectId, principal, req), "Activity logged"));
    }

    @GetMapping("/approvals")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "View append-only project approval ledger")
    public ResponseEntity<ApiResponse<List<ApprovalLedgerDto>>> getApprovals(
            @PathVariable Long projectId,
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) Long entityId
    ) {
        return ResponseEntity.ok(ApiResponse.success(service.getApprovals(projectId, entityType, entityId)));
    }
}
