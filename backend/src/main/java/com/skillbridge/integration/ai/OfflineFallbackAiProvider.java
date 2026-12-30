package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiModels.AiRequest;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.List;

/**
 * Deterministic zero-network fallback provider used whenever no live API key is configured
 * or an external LLM call fails. Clearly marks every response as fallbackUsed=true & prediction=true.
 */
@Component
public class OfflineFallbackAiProvider implements AiModelProvider {

    @Override
    public String getName() {
        return "OFFLINE_FALLBACK";
    }

    @Override
    public String getModel() {
        return "skillbridge-deterministic-v1";
    }

    @Override
    public boolean isAvailable() {
        return true;
    }

    @Override
    public AiResponse generate(AiRequest request) {
        String preview = request.userPrompt().length() > 160
                ? request.userPrompt().substring(0, 160) + "..."
                : request.userPrompt();
        String synthesized = "[Offline AI Analysis — feature: " + request.feature() + "] "
                + "No external LLM API key is active, so this response is a deterministic estimate based on your sanitized input: \""
                + preview + "\". Human approval is required for all contract, scope, milestone, and payment decisions.";
        return new AiResponse(
                synthesized,
                getName(),
                getModel(),
                true,
                true,
                List.of("OFFLINE_MODE"),
                0L,
                Instant.now()
        );
    }
}
