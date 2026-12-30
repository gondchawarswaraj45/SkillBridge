package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.QualityDtos.*;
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
@RequestMapping("/api/v1/projects/{projectId}/monitoring/quality")
@RequiredArgsConstructor
@Tag(name = "Quality & Testing Monitoring", description = "8 QA test suites, execution results, bug tracker & quality metrics")
public class QualityController {

    private final QualityService qualityService;

    @GetMapping
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Get quality metrics, test cases, and bugs")
    public ResponseEntity<ApiResponse<QualityOverviewResponse>> getOverview(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(qualityService.getOverview(projectId)));
    }

    @PostMapping("/test-cases")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<TestCaseResponse>> createTestCase(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateTestCaseRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(qualityService.createTestCase(projectId, req), "Test case created"));
    }

    @PostMapping("/test-cases/{testCaseId}/results")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<TestResultDto>> recordResult(
            @PathVariable Long projectId,
            @PathVariable Long testCaseId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody RecordTestResultRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(qualityService.recordTestResult(projectId, testCaseId, principal, req), "Test result recorded"));
    }

    @PostMapping("/bugs")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<BugResponse>> reportBug(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateBugRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(qualityService.reportBug(projectId, principal, req), "Bug logged"));
    }

    @PutMapping("/bugs/{bugId}/status")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<BugResponse>> updateBugStatus(
            @PathVariable Long projectId,
            @PathVariable Long bugId,
            @Valid @RequestBody UpdateBugStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(qualityService.updateBugStatus(projectId, bugId, req), "Bug status updated"));
    }
}
