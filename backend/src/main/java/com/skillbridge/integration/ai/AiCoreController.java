package com.skillbridge.integration.ai;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.integration.ai.AiModels.AiProviderStatus;
import com.skillbridge.integration.ai.AiModels.AiRequest;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
@Tag(name = "AI Core Router", description = "Multi-provider AI router (OpenAI/Gemini/Offline fallback) with Guardrails, PII Redaction, Rate Limit & Audit advisors")
public class AiCoreController {

    private final AiRouterService routerService;

    public record GenericAiPromptRequest(@NotBlank String prompt, String feature) {}

    @GetMapping("/status")
    @Operation(summary = "Check active AI provider, fallback availability, PII redaction, and rate limits")
    public ResponseEntity<ApiResponse<AiProviderStatus>> status() {
        return ResponseEntity.ok(ApiResponse.success(routerService.getStatus()));
    }

    @PostMapping("/chat")
    @Operation(summary = "Send a prompt through the SkillBridge AI advisor pipeline")
    public ResponseEntity<ApiResponse<AiResponse>> chat(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody GenericAiPromptRequest req
    ) {
        String feature = (req.feature() == null || req.feature().isBlank()) ? "GENERAL_ASSISTANT" : req.feature().trim().toUpperCase();
        AiRequest aiReq = new AiRequest(
                feature,
                "You are the SkillBridge AI assistant. Never fabricate verified facts or approve contracts/payments autonomously.",
                req.prompt(),
                principal.getId(),
                principal.getFullName(),
                principal.getRole().name(),
                Map.of()
        );
        return ResponseEntity.ok(ApiResponse.success(routerService.execute(aiReq)));
    }
}
