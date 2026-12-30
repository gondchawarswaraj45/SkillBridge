package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiModels.AiRequest;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@Component
public class OpenAiChatProvider implements AiModelProvider {

    private final AiProperties properties;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public OpenAiChatProvider(
            AiProperties properties,
            @Qualifier("aiRestClient") RestClient restClient,
            ObjectMapper objectMapper
    ) {
        this.properties = properties;
        this.restClient = restClient;
        this.objectMapper = objectMapper;
    }

    @Override
    public String getName() {
        return "OPENAI";
    }

    @Override
    public String getModel() {
        return properties.getOpenai().getModel();
    }

    @Override
    public boolean isAvailable() {
        return properties.getOpenai().isConfigured();
    }

    @Override
    public AiResponse generate(AiRequest request) {
        var cfg = properties.getOpenai();
        Map<String, Object> body = Map.of(
                "model", cfg.getModel(),
                "messages", List.of(
                        Map.of("role", "system", "content", request.systemPrompt() != null
                                ? request.systemPrompt()
                                : "You are the SkillBridge AI assistant. Never fabricate verified facts or approve payments."),
                        Map.of("role", "user", "content", request.userPrompt())
                ),
                "temperature", 0.2
        );
        String raw = restClient.post()
                .uri(cfg.getBaseUrl() + "/chat/completions")
                .header("Authorization", "Bearer " + cfg.getApiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String.class);

        JsonNode root = objectMapper.readTree(raw);
        String content = root.path("choices").path(0).path("message").path("content").asString("");
        return new AiResponse(content, getName(), cfg.getModel(), false, true, List.of(), 0L, Instant.now());
    }
}
