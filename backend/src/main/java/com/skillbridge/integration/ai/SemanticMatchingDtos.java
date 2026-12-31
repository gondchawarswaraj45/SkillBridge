package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiToolsDtos.AiMeta;
import com.skillbridge.websocket.MeetingDtos.ActionItemDto;
import com.skillbridge.websocket.MeetingDtos.MeetingSummaryDto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public final class SemanticMatchingDtos {

    private SemanticMatchingDtos() {}

    public record SemanticSearchRequest(
            @NotBlank @Size(max = 2000) String query,
            List<String> requiredSkills,
            Integer topK
    ) {}

    public record TalentMatchDto(
            Long freelancerUserId,
            String fullName,
            String professionalTitle,
            String availability,
            BigDecimal hourlyRate,
            BigDecimal ratingAverage,
            int matchScore,
            double cosineSimilarity,
            List<String> matchedSkills,
            List<String> missingSkills,
            String reason,
            String embeddingProvider
    ) {}

    public record ProjectMatchDto(
            Long projectId,
            String title,
            BigDecimal budgetMin,
            BigDecimal budgetMax,
            String contractModel,
            int matchScore,
            double cosineSimilarity,
            List<String> matchedSkills,
            String reason,
            String embeddingProvider
    ) {}

    public record ReindexResponse(long freelancersIndexed, long projectsIndexed, String embeddingProvider) {}

    public record GenerateMeetingSummaryRequest(
            @NotBlank @Size(max = 7500) String transcriptText
    ) {}

    public record MeetingAiSummaryResponse(
            MeetingSummaryDto savedSummary,
            List<String> discussionPoints,
            List<String> unresolvedQuestions,
            List<ActionItemDto> reviewableActionItems,
            AiMeta meta
    ) {}
}
