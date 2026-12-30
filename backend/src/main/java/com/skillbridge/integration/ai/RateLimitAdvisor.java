package com.skillbridge.integration.ai;

import com.skillbridge.exception.AppException;
import com.skillbridge.integration.ai.AiModels.AiContext;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

@Component
@RequiredArgsConstructor
public class RateLimitAdvisor implements AiAdvisor {

    private static final long WINDOW_MS = 60_000L;

    private final AiProperties properties;
    private final ConcurrentHashMap<Long, Deque<Long>> buckets = new ConcurrentHashMap<>();

    @Override
    public int getOrder() {
        return 10;
    }

    @Override
    public AiResponse advise(AiContext context, AiAdvisorChain chain) {
        Long key = context.request().actorId() != null ? context.request().actorId() : -1L;
        int limit = Math.max(1, properties.getRateLimitPerMinute());
        long now = Instant.now().toEpochMilli();

        Deque<Long> deque = buckets.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (deque) {
            while (!deque.isEmpty() && now - deque.peekFirst() > WINDOW_MS) {
                deque.pollFirst();
            }
            if (deque.size() >= limit) {
                throw new AppException(HttpStatus.TOO_MANY_REQUESTS,
                        "AI rate limit exceeded (" + limit + " requests/min). Please retry shortly.");
            }
            deque.addLast(now);
        }
        return chain.next(context);
    }

    public void resetForUser(Long userId) {
        buckets.remove(userId != null ? userId : -1L);
    }
}
