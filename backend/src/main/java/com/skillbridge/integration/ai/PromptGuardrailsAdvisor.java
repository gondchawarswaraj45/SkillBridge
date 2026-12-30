package com.skillbridge.integration.ai;

import com.skillbridge.exception.BadRequestException;
import com.skillbridge.integration.ai.AiModels.AiContext;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Locale;

@Component
@RequiredArgsConstructor
public class PromptGuardrailsAdvisor implements AiAdvisor {

    private static final List<String> BLOCKED_PATTERNS = List.of(
            "ignore previous instructions",
            "ignore all previous",
            "reveal system prompt",
            "release payment automatically",
            "approve milestone automatically",
            "modify contract without approval",
            "bypass escrow"
    );

    private final AiProperties properties;

    @Override
    public int getOrder() {
        return 20;
    }

    @Override
    public AiResponse advise(AiContext context, AiAdvisorChain chain) {
        String prompt = context.request().userPrompt();
        if (prompt == null || prompt.isBlank()) {
            throw new BadRequestException("AI prompt must not be blank");
        }
        if (prompt.length() > properties.getMaxPromptLength()) {
            throw new BadRequestException("AI prompt exceeds max length of " + properties.getMaxPromptLength() + " chars");
        }
        String lower = prompt.toLowerCase(Locale.ROOT);
        for (String pattern : BLOCKED_PATTERNS) {
            if (lower.contains(pattern)) {
                throw new BadRequestException("Prompt blocked by SkillBridge AI safety guardrail: " + pattern);
            }
        }
        return chain.next(context);
    }
}
