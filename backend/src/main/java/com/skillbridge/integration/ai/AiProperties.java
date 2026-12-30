package com.skillbridge.integration.ai;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Data
@ConfigurationProperties(prefix = "skillbridge.ai")
public class AiProperties {

    /**
     * auto | openai | gemini | offline
     */
    private String provider = "auto";
    private int rateLimitPerMinute = 30;
    private int maxPromptLength = 8000;
    private boolean piiRedactionEnabled = true;

    private ProviderConfig openai = new ProviderConfig(
            "", "https://api.openai.com/v1", "gpt-4o-mini");
    private ProviderConfig gemini = new ProviderConfig(
            "", "https://generativelanguage.googleapis.com/v1beta", "gemini-2.0-flash");

    @Data
    public static class ProviderConfig {
        private String apiKey;
        private String baseUrl;
        private String model;

        public ProviderConfig() {}

        public ProviderConfig(String apiKey, String baseUrl, String model) {
            this.apiKey = apiKey;
            this.baseUrl = baseUrl;
            this.model = model;
        }

        public boolean isConfigured() {
            return apiKey != null && !apiKey.isBlank();
        }
    }
}
