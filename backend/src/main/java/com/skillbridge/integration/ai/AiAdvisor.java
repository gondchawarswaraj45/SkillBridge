package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiModels.AiContext;
import com.skillbridge.integration.ai.AiModels.AiResponse;

/**
 * Spring AI-compatible advisor contract executed around every AI model call.
 */
public interface AiAdvisor {
    int getOrder();
    AiResponse advise(AiContext context, AiAdvisorChain chain);

    @FunctionalInterface
    interface AiAdvisorChain {
        AiResponse next(AiContext context);
    }
}
