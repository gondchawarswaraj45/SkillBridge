package com.skillbridge.websocket;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.MessagingDtos.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/conversations")
@RequiredArgsConstructor
@Tag(name = "Messaging & Conversations", description = "REST conversation APIs backed by STOMP /ws real-time broadcast")
public class MessagingController {

    private final MessagingService messagingService;

    @PostMapping
    @Operation(summary = "Create or reuse a conversation thread")
    public ResponseEntity<ApiResponse<ConversationDto>> createConversation(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateConversationRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(messagingService.createConversation(principal, req), "Conversation ready"));
    }

    @GetMapping
    @Operation(summary = "List authenticated user's conversations with unread counts")
    public ResponseEntity<ApiResponse<List<ConversationDto>>> listMyConversations(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(messagingService.listMyConversations(principal.getId())));
    }

    @GetMapping("/{conversationId}/messages")
    @Operation(summary = "List paginated messages in a conversation (participants or read-only Admin)")
    public ResponseEntity<ApiResponse<PageResponse<MessageDto>>> getMessages(
            @PathVariable Long conversationId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(messagingService.getMessages(conversationId, principal, page, size)));
    }

    @PostMapping("/{conversationId}/messages")
    @Operation(summary = "Send a message (persists, runs off-platform scam check, broadcasts over STOMP & pushes notification)")
    public ResponseEntity<ApiResponse<MessageDto>> sendMessage(
            @PathVariable Long conversationId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody SendMessageRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(messagingService.sendMessage(conversationId, principal, req), "Message sent"));
    }

    @PutMapping("/{conversationId}/read")
    @Operation(summary = "Mark incoming messages in a conversation as read")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> markRead(
            @PathVariable Long conversationId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        int updated = messagingService.markConversationRead(conversationId, principal);
        return ResponseEntity.ok(ApiResponse.success(Map.of("markedRead", updated), "Conversation marked read"));
    }
}
