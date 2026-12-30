package com.skillbridge.integration.ai;

import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AiModels {

    private AiModels() {}

    public record AiRequest(
            String feature,
            String systemPrompt,
            String userPrompt,
            Long actorId,
            String actorName,
            String actorRole,
            Map<String, Object> metadata
    ) {
        public AiRequest withUserPrompt(String sanitizedPrompt) {
            return new AiRequest(feature, systemPrompt, sanitizedPrompt, actorId, actorName, actorRole, metadata);
        }
    }

    public record AiContext(
            AiRequest request,
            List<String> advisorNotes,
            int redactedCount
    ) {
        public AiContext withRequest(AiRequest updated, int addedRedactions, String note) {
            var nextNotes = new java.util.ArrayList<>(advisorNotes);
            if (note != null && !note.isBlank()) nextNotes.add(note);
            return new AiContext(updated, List.copyOf(nextNotes), redactedCount + addedRedactions);
        }
    }

    public record AiResponse(
            String content,
            String provider,
            String model,
            boolean fallbackUsed,
            boolean prediction,
            List<String> advisorNotes,
            long latencyMs,
            Instant generatedAt
    ) {}

    public record AiProviderStatus(
            String configuredMode,
            String activeProvider,
            boolean openaiConfigured,
            boolean geminiConfigured,
            boolean offlineFallbackAvailable,
            boolean piiRedactionEnabled,
            int rateLimitPerMinute
    ) {}
}
