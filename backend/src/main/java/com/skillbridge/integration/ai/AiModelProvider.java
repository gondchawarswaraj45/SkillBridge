package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiModels.AiRequest;
import com.skillbridge.integration.ai.AiModels.AiResponse;

public interface AiModelProvider {
    String getName();
    String getModel();
    boolean isAvailable();
    AiResponse generate(AiRequest request);
}
