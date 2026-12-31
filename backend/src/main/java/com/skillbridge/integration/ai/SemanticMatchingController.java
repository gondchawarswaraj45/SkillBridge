package com.skillbridge.integration.ai;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.integration.ai.SemanticMatchingDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Semantic Matching & AI Meeting Summaries", description = "Cosine-similarity vector matching & transcript-to-action-item meeting intelligence")
public class SemanticMatchingController {

    private final SemanticMatchingService matchingService;
    private final MeetingAiSummaryService meetingAiSummaryService;

    @PostMapping("/api/v1/ai/matching/reindex")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Rebuild freelancer & open-project vector indexes (Admin only)")
    public ResponseEntity<ApiResponse<ReindexResponse>> reindex() {
        return ResponseEntity.ok(ApiResponse.success(matchingService.reindexAll(), "Vector store reindexed"));
    }

    @GetMapping("/api/v1/ai/matching/projects/{projectId}/freelancers")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Find semantically best-matched freelancers for a project")
    public ResponseEntity<ApiResponse<List<TalentMatchDto>>> matchFreelancers(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "10") int topK
    ) {
        return ResponseEntity.ok(ApiResponse.success(matchingService.matchFreelancersForProject(projectId, topK)));
    }

    @PostMapping("/api/v1/ai/matching/search")
    @Operation(summary = "Ad-hoc semantic talent search combining cosine similarity & skill overlap")
    public ResponseEntity<ApiResponse<List<TalentMatchDto>>> searchTalent(
            @Valid @RequestBody SemanticSearchRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(matchingService.searchTalent(req)));
    }

    @GetMapping("/api/v1/ai/matching/freelancers/me/projects")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Recommend OPEN projects semantically matched to the authenticated Freelancer")
    public ResponseEntity<ApiResponse<List<ProjectMatchDto>>> matchMyProjects(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(defaultValue = "10") int topK
    ) {
        return ResponseEntity.ok(ApiResponse.success(matchingService.matchProjectsForFreelancer(principal.getId(), topK)));
    }

    @PostMapping("/api/v1/projects/{projectId}/monitoring/meetings/{meetingId}/ai-summary")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Generate AI meeting summary, decisions, open questions & reviewable action items from transcript")
    public ResponseEntity<ApiResponse<MeetingAiSummaryResponse>> generateMeetingSummary(
            @PathVariable Long projectId,
            @PathVariable Long meetingId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody GenerateMeetingSummaryRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                meetingAiSummaryService.generateAndSave(projectId, meetingId, principal, req),
                "AI meeting summary generated for review"));
    }
}
