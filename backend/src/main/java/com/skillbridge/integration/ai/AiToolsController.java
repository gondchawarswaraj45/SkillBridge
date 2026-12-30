package com.skillbridge.integration.ai;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.integration.ai.AiToolsDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai/tools")
@RequiredArgsConstructor
@Tag(name = "AI Structured Output Tools", description = "6 advisor-protected AI tools with typed JSON output & deterministic offline fallback")
public class AiToolsController {

    private final AiStructuredToolsService toolsService;

    @PostMapping("/resume-analyze")
    @Operation(summary = "Analyze resume ATS score, detected/missing skills, and improvements")
    public ResponseEntity<ApiResponse<ResumeAnalysisResult>> analyzeResume(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ResumeAnalyzeRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(toolsService.analyzeResume(principal, req)));
    }

    @PostMapping("/project-scope")
    @Operation(summary = "Generate structured project scope, modules, and milestone plan")
    public ResponseEntity<ApiResponse<ProjectScopeResult>> generateScope(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ProjectScopeRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(toolsService.generateScope(principal, req)));
    }

    @PostMapping("/proposal-draft")
    @Operation(summary = "Draft tailored freelancer proposal with talking points & questions")
    public ResponseEntity<ApiResponse<ProposalDraftResult>> draftProposal(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ProposalDraftRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(toolsService.draftProposal(principal, req)));
    }

    @PostMapping("/budget-estimate")
    @Operation(summary = "Estimate project budget range and phase breakdown")
    public ResponseEntity<ApiResponse<BudgetEstimateResult>> estimateBudget(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody BudgetEstimateRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(toolsService.estimateBudget(principal, req)));
    }

    @PostMapping("/career-roadmap")
    @Operation(summary = "Build phased career growth roadmap with skill gaps")
    public ResponseEntity<ApiResponse<CareerRoadmapResult>> careerRoadmap(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CareerRoadmapRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(toolsService.generateCareerRoadmap(principal, req)));
    }

    @PostMapping("/scam-check")
    @Operation(summary = "Score message/project text for off-platform scam & fraud risk")
    public ResponseEntity<ApiResponse<ScamCheckResult>> scamCheck(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ScamCheckRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(toolsService.checkScamRisk(principal, req)));
    }
}
