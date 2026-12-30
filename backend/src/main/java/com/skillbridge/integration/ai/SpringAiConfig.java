package com.skillbridge.integration.ai;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

/**
 * JDK 17-compatible Spring AI-style Multi-Provider Router configuration.
 * Structured behind AiModelProvider & AiAdvisor contracts so OpenAI/Gemini REST
 * providers can be swapped directly onto Spring AI 2.x starters once JDK 21 is active.
 */
@Configuration
@EnableConfigurationProperties(AiProperties.class)
public class SpringAiConfig {

    @Bean(name = "aiRestClient")
    public RestClient aiRestClient() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(5000);
        factory.setReadTimeout(25000);
        return RestClient.builder().requestFactory(factory).build();
    }
}
