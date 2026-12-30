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
public class GeminiChatProvider implements AiModelProvider {

    private final AiProperties properties;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public GeminiChatProvider(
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
        return "GEMINI";
    }

    @Override
    public String getModel() {
        return properties.getGemini().getModel();
    }

    @Override
    public boolean isAvailable() {
        return properties.getGemini().isConfigured();
    }

    @Override
    public AiResponse generate(AiRequest request) {
        var cfg = properties.getGemini();
        String combinedPrompt = (request.systemPrompt() != null ? request.systemPrompt() + "\n\n" : "")
                + request.userPrompt();
        Map<String, Object> body = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", combinedPrompt))))
        );
        String url = cfg.getBaseUrl() + "/models/" + cfg.getModel() + ":generateContent?key=" + cfg.getApiKey();
        String raw = restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(String.class);

        JsonNode root = objectMapper.readTree(raw);
        String content = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asString("");
        return new AiResponse(content, getName(), cfg.getModel(), false, true, List.of(), 0L, Instant.now());
    }
}
