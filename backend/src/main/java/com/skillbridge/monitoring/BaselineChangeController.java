package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.BaselineChangeDtos.*;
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
@RequestMapping("/api/v1/projects/{projectId}")
@RequiredArgsConstructor
@Tag(name = "Project Baseline & Change Requests", description = "Immutable original baseline and dual-approval amendment workflow")
public class BaselineChangeController {

    private final BaselineChangeService service;

    @GetMapping("/monitoring/baseline")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Retrieve immutable original baseline and current revised baseline")
    public ResponseEntity<ApiResponse<BaselineResponse>> getBaseline(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(service.getBaseline(projectId), "Project baseline retrieved"));
    }

    @GetMapping("/change-requests")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List change requests and approval history for a project")
    public ResponseEntity<ApiResponse<List<ChangeRequestResponse>>> listChangeRequests(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(service.listChangeRequests(projectId)));
    }

    @PostMapping("/change-requests")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Create change request (Client or assigned Freelancer only; Admin read-only)")
    public ResponseEntity<ApiResponse<ChangeRequestResponse>> createChangeRequest(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateChangeRequestPayload req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        service.createChangeRequest(projectId, principal, req),
                        "Change request submitted for dual approval"));
    }

    @PostMapping("/change-requests/{crId}/decide")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Approve or reject change request; updates revised baseline once BOTH parties approve")
    public ResponseEntity<ApiResponse<ChangeRequestResponse>> decideChangeRequest(
            @PathVariable Long projectId,
            @PathVariable Long crId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody DecideChangeRequestPayload req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                service.decideChangeRequest(projectId, crId, principal, req),
                "Change request decision recorded"));
    }
}
