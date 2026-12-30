package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiAdvisor.AiAdvisorChain;
import com.skillbridge.integration.ai.AiModels.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.function.Function;

@Slf4j
@Service
public class AiRouterService {

    private final AiProperties properties;
    private final OpenAiChatProvider openAiProvider;
    private final GeminiChatProvider geminiProvider;
    private final OfflineFallbackAiProvider offlineProvider;
    private final List<AiAdvisor> orderedAdvisors;

    public AiRouterService(
            AiProperties properties,
            OpenAiChatProvider openAiProvider,
            GeminiChatProvider geminiProvider,
            OfflineFallbackAiProvider offlineProvider,
            List<AiAdvisor> advisors
    ) {
        this.properties = properties;
        this.openAiProvider = openAiProvider;
        this.geminiProvider = geminiProvider;
        this.offlineProvider = offlineProvider;
        this.orderedAdvisors = advisors.stream()
                .sorted(Comparator.comparingInt(AiAdvisor::getOrder))
                .toList();
    }

    public AiResponse execute(AiRequest request) {
        return execute(request, offlineProvider::generate);
    }

    public AiResponse execute(AiRequest request, Function<AiRequest, AiResponse> domainOfflineFallback) {
        AiAdvisorChain terminal = ctx -> invokeProvider(ctx.request(), domainOfflineFallback);
        AiAdvisorChain chain = terminal;
        for (int i = orderedAdvisors.size() - 1; i >= 0; i--) {
            AiAdvisor advisor = orderedAdvisors.get(i);
            AiAdvisorChain next = chain;
            chain = ctx -> advisor.advise(ctx, next);
        }
        return chain.next(new AiContext(request, List.of(), 0));
    }

    public AiProviderStatus getStatus() {
        AiModelProvider selected = selectProvider();
        return new AiProviderStatus(
                properties.getProvider(),
                selected.getName(),
                openAiProvider.isAvailable(),
                geminiProvider.isAvailable(),
                true,
                properties.isPiiRedactionEnabled(),
                properties.getRateLimitPerMinute()
        );
    }

    private AiResponse invokeProvider(AiRequest sanitizedRequest, Function<AiRequest, AiResponse> offlineFn) {
        AiModelProvider provider = selectProvider();
        if (provider == offlineProvider) {
            return offlineFn.apply(sanitizedRequest);
        }
        try {
            return provider.generate(sanitizedRequest);
        } catch (Exception ex) {
            log.warn("Primary AI provider {} failed for feature={}: {}. Falling back to offline engine.",
                    provider.getName(), sanitizedRequest.feature(), ex.getMessage());
            AiResponse fallback = offlineFn.apply(sanitizedRequest);
            var notes = new ArrayList<>(fallback.advisorNotes());
            notes.add("LIVE_PROVIDER_FALLBACK:" + provider.getName());
            return new AiResponse(
                    fallback.content(),
                    fallback.provider(),
                    fallback.model(),
                    true,
                    true,
                    notes,
                    fallback.latencyMs(),
                    Instant.now()
            );
        }
    }

    private AiModelProvider selectProvider() {
        String mode = properties.getProvider() == null
                ? "auto" : properties.getProvider().trim().toLowerCase(Locale.ROOT);
        return switch (mode) {
            case "openai" -> openAiProvider.isAvailable() ? openAiProvider : offlineProvider;
            case "gemini" -> geminiProvider.isAvailable() ? geminiProvider : offlineProvider;
            case "offline" -> offlineProvider;
            default -> {
                if (openAiProvider.isAvailable()) yield openAiProvider;
                if (geminiProvider.isAvailable()) yield geminiProvider;
                yield offlineProvider;
            }
        };
    }
}
