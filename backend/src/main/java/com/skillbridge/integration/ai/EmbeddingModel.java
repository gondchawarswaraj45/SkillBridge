package com.skillbridge.integration.ai;

/**
 * Spring AI-compatible embedding model contract used by InMemoryVectorStore.
 */
public interface EmbeddingModel {
    double[] embed(String text);
    String getProviderName();
}
