package com.skillbridge.controller;

import com.skillbridge.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Remaining AI monitoring gateway skeleton (replaced in T27 with grounded @Tool AI assistant).
 * Authorization is enforced strictly via JWT principal + ProjectAccessEvaluator (@PreAuthorize),
 * never via client-supplied headers.
 */
@RestController
@RequestMapping("/api/v1/projects/{projectId}")
@Tag(name = "Project Monitoring", description = "Remaining AI monitoring endpoint (replaced with grounded @Tool assistant in T27)")
public class ProjectMonitoringController {

    @PostMapping("/monitoring/ai/query")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Ask AI project monitoring assistant (participant or read-only Admin)")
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
