package com.skillbridge.integration.ai;

import com.skillbridge.governance.AuditLogService;
import com.skillbridge.integration.ai.AiModels.AiContext;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.ArrayList;

@Slf4j
@Component
@RequiredArgsConstructor
public class AiAuditAdvisor implements AiAdvisor {

    private final AuditLogService auditLogService;

    @Override
    public int getOrder() {
        return 40;
    }

    @Override
    public AiResponse advise(AiContext context, AiAdvisorChain chain) {
        long start = System.currentTimeMillis();
        AiResponse response = chain.next(context);
        long latencyMs = System.currentTimeMillis() - start;

        var notes = new ArrayList<>(context.advisorNotes());
        notes.addAll(response.advisorNotes());

        var req = context.request();
        String details = "feature=" + req.feature()
                + ", provider=" + response.provider()
                + ", model=" + response.model()
                + ", fallback=" + response.fallbackUsed()
                + ", redactedCount=" + context.redactedCount()
                + ", promptChars=" + req.userPrompt().length()
                + ", latencyMs=" + latencyMs;

        try {
            auditLogService.record(
                    req.actorId(),
                    req.actorName() != null ? req.actorName() : "System",
                    req.actorRole() != null ? req.actorRole() : "SYSTEM",
                    "AI_QUERY",
                    "AI:" + req.feature(),
                    details,
                    null
            );
        } catch (Exception ex) {
            log.warn("Failed to persist AI audit log: {}", ex.getMessage());
        }

        return new AiResponse(
                response.content(),
                response.provider(),
                response.model(),
                response.fallbackUsed(),
                response.prediction(),
                notes,
                latencyMs,
                response.generatedAt()
        );
    }
}
