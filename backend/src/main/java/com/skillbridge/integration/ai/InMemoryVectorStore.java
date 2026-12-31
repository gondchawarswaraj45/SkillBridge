package com.skillbridge.integration.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Component
@RequiredArgsConstructor
public class InMemoryVectorStore {

    private final EmbeddingModel embeddingModel;
    private final ConcurrentHashMap<String, VectorDocument> store = new ConcurrentHashMap<>();

    public record VectorDocument(
            String id,
            String namespace,
            String text,
            Map<String, Object> metadata,
            double[] vector
    ) {}

    public record ScoredVectorDocument(
            String id,
            String namespace,
            String text,
            Map<String, Object> metadata,
            double score
    ) {}

    public void upsert(String namespace, String id, String text, Map<String, Object> metadata) {
        String key = namespace + ":" + id;
        double[] vector = embeddingModel.embed(text);
        store.put(key, new VectorDocument(id, namespace, text, metadata != null ? Map.copyOf(metadata) : Map.of(), vector));
    }

    public List<ScoredVectorDocument> similaritySearch(String namespace, String queryText, int topK) {
        double[] queryVec = embeddingModel.embed(queryText);
        int limit = Math.max(1, Math.min(topK, 50));
        return store.values().stream()
                .filter(d -> d.namespace().equals(namespace))
                .map(d -> new ScoredVectorDocument(
                        d.id(),
                        d.namespace(),
                        d.text(),
                        d.metadata(),
                        LocalHashingEmbeddingModel.cosineSimilarity(queryVec, d.vector())
                ))
                .sorted(Comparator.comparingDouble(ScoredVectorDocument::score).reversed())
                .limit(limit)
                .toList();
    }

    public void deleteByNamespace(String namespace) {
        store.entrySet().removeIf(e -> e.getValue().namespace().equals(namespace));
    }

    public long count(String namespace) {
        return store.values().stream().filter(d -> d.namespace().equals(namespace)).count();
    }

    public String getEmbeddingProvider() {
        return embeddingModel.getProviderName();
    }
}
