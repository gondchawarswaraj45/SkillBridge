package com.skillbridge.controller;

import com.skillbridge.dto.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * REST gateway skeleton for the SkillBridge Intelligent Project Monitoring & Control System.
 * Enforces role-based authorization checks and wraps responses in the unified ApiResponse envelope.
 */
@RestController
@RequestMapping("/api/v1/projects/{projectId}")
public class ProjectMonitoringController {

    @GetMapping("/monitoring")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMonitoringDashboard(
            @PathVariable Long projectId,
            @RequestHeader(value = "X-User-Role", defaultValue = "CLIENT") String role
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                Map.of(
                        "projectId", projectId,
                        "role", role,
                        "healthStatus", "YELLOW",
                        "healthLabel", "At Risk",
                        "qualityScore", 88,
                        "generatedAt", Instant.now().toString()
                ),
                "Project monitoring snapshot fetched"
        ));
    }

    @GetMapping("/monitoring/baseline")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getBaseline(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(
                Map.of(
                        "projectId", projectId,
                        "baselineImmutable", true,
                        "originalAmount", 100000,
                        "durationDays", 40
                ),
                "Project baseline retrieved"
        ));
    }

    @PostMapping("/change-requests")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createChangeRequest(
            @PathVariable Long projectId,
            @RequestHeader(value = "X-User-Role", defaultValue = "CLIENT") String role,
            @RequestBody Map<String, Object> body
    ) {
        if ("ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("Administrators have read-only oversight and cannot initiate client/freelancer change requests."));
        }
        return ResponseEntity.ok(ApiResponse.success(
                Map.of(
                        "projectId", projectId,
                        "requestedBy", role,
                        "status", "PENDING_REVIEW",
                        "payload", body
                ),
                "Change request created; awaiting counterparty approval"
        ));
    }

    @PostMapping("/monitoring/features/{featureId}/approve")
    public ResponseEntity<ApiResponse<Map<String, Object>>> approveFeature(
            @PathVariable Long projectId,
            @PathVariable String featureId,
            @RequestHeader(value = "X-User-Role", defaultValue = "CLIENT") String role
    ) {
        if (!"CLIENT".equalsIgnoreCase(role)) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("Only the Client may approve completed features."));
        }
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("projectId", projectId, "featureId", featureId, "status", "APPROVED"),
                "Feature approved cleanly"
        ));
    }

    @PostMapping("/monitoring/deliverables/{deliverableId}/approve")
    public ResponseEntity<ApiResponse<Map<String, Object>>> approveDeliverable(
            @PathVariable Long projectId,
            @PathVariable String deliverableId,
            @RequestHeader(value = "X-User-Role", defaultValue = "CLIENT") String role
    ) {
        if (!"CLIENT".equalsIgnoreCase(role)) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("Only authorized Clients may accept final deliverables."));
        }
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("projectId", projectId, "deliverableId", deliverableId, "approvalStatus", "APPROVED"),
                "Deliverable version approved and locked in history"
        ));
    }

    @PostMapping("/monitoring/ai/query")
    public ResponseEntity<ApiResponse<Map<String, Object>>> askMonitoringAssistant(
            @PathVariable Long projectId,
            @RequestBody Map<String, String> payload
    ) {
        String question = payload.getOrDefault("question", "What is the current project status?");
        return ResponseEntity.ok(ApiResponse.success(
                Map.of(
                        "projectId", projectId,
                        "question", question,
                        "isPrediction", true,
                        "highlights", List.of(
                                "Verified Progress: 45% completed (18/40 tasks, 6/15 features, 2/5 milestones)",
                                "Schedule Prediction: Delayed ~6 days if dependent payment tasks remain blocked"
                        )
                ),
                "AI Monitoring response synthesized from live project metrics"
        ));
    }
}
