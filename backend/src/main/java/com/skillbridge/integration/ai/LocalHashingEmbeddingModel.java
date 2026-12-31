package com.skillbridge.integration.ai;

import org.springframework.stereotype.Component;

import java.util.*;

/**
 * Deterministic 256-dimension unit-normalized hashing embedding model combining
 * unigrams, bigrams, and 3-char prefixes so offline semantic similarity works
 * reliably without external network dependencies.
 */
@Component
public class LocalHashingEmbeddingModel implements EmbeddingModel {

    private static final int DIMENSIONS = 256;
    private static final Set<String> STOP_WORDS = Set.of(
            "the", "and", "for", "with", "that", "this", "from", "are", "was", "will",
            "into", "your", "have", "has", "need", "needs", "build", "using", "based"
    );

    @Override
    public double[] embed(String text) {
        double[] vec = new double[DIMENSIONS];
        if (text == null || text.isBlank()) {
            return vec;
        }
        String[] rawTokens = text.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9+#.\\s]", " ")
                .trim()
                .split("\\s+");

        List<String> tokens = new ArrayList<>();
        for (String t : rawTokens) {
            if (t.length() >= 2 && !STOP_WORDS.contains(t)) {
                tokens.add(t);
            }
        }

        for (int i = 0; i < tokens.size(); i++) {
            String tok = tokens.get(i);
            addFeature(vec, tok, 2.0);
            if (tok.length() >= 4) {
                addFeature(vec, "pre:" + tok.substring(0, 4), 0.75);
            }
            if (i + 1 < tokens.size()) {
                addFeature(vec, tok + "_" + tokens.get(i + 1), 1.5);
            }
        }

        double norm = 0.0;
        for (double v : vec) norm += v * v;
        if (norm > 0.0) {
            double inv = 1.0 / Math.sqrt(norm);
            for (int i = 0; i < vec.length; i++) vec[i] *= inv;
        }
        return vec;
    }

    @Override
    public String getProviderName() {
        return "LOCAL_HASHING_256D";
    }

    private void addFeature(double[] vec, String feature, double weight) {
        int hash = feature.hashCode();
        int bucket = Math.floorMod(hash, DIMENSIONS);
        double sign = ((hash >>> 31) == 0) ? 1.0 : -1.0;
        vec[bucket] += sign * weight;
    }

    public static double cosineSimilarity(double[] a, double[] b) {
        if (a == null || b == null || a.length != b.length) return 0.0;
        double dot = 0.0, normA = 0.0, normB = 0.0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        if (normA == 0.0 || normB == 0.0) return 0.0;
        return Math.max(0.0, Math.min(1.0, dot / (Math.sqrt(normA) * Math.sqrt(normB))));
    }
}
