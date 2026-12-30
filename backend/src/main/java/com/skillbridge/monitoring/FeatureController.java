package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.FeatureDtos.*;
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
@RequestMapping("/api/v1/projects/{projectId}/monitoring/features")
@RequiredArgsConstructor
@Tag(name = "Feature & Scope Monitoring", description = "Feature-level delivery tracking, submission, revisions & Client-only approval")
public class FeatureController {

    private final FeatureService featureService;

    @GetMapping
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List project features and statuses")
    public ResponseEntity<ApiResponse<List<FeatureResponse>>> list(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(featureService.list(projectId)));
    }

    @PostMapping
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Create a project feature")
    public ResponseEntity<ApiResponse<FeatureResponse>> create(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateFeatureRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(featureService.create(projectId, req), "Feature created"));
    }

    @PutMapping("/{featureId}")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Update feature progress/details")
    public ResponseEntity<ApiResponse<FeatureResponse>> update(
            @PathVariable Long projectId,
            @PathVariable Long featureId,
            @Valid @RequestBody UpdateFeatureRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                featureService.update(projectId, featureId, req), "Feature updated"));
    }

    @PostMapping("/{featureId}/submit")
    @PreAuthorize("@projectAccess.canWorkAsFreelancer(#projectId, authentication)")
    @Operation(summary = "Submit or resubmit feature for Client review (Freelancer only)")
    public ResponseEntity<ApiResponse<FeatureResponse>> submit(
            @PathVariable Long projectId,
            @PathVariable Long featureId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                featureService.submitForReview(projectId, featureId, principal), "Feature submitted for review"));
    }

    @PostMapping("/{featureId}/request-revision")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    @Operation(summary = "Request modifications on submitted feature (owning Client only)")
    public ResponseEntity<ApiResponse<FeatureResponse>> requestRevision(
            @PathVariable Long projectId,
            @PathVariable Long featureId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody RevisionRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                featureService.requestRevision(projectId, featureId, principal, req), "Revision requested"));
    }

    @PostMapping("/{featureId}/approve")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    @Operation(summary = "Approve completed feature (owning Client only)")
    public ResponseEntity<ApiResponse<FeatureResponse>> approve(
            @PathVariable Long projectId,
            @PathVariable Long featureId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                featureService.approve(projectId, featureId, principal), "Feature approved cleanly"));
    }
}
