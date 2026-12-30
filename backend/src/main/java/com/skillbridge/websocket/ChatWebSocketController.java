package com.skillbridge.websocket;

import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.MessagingDtos.SendMessageRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

    private final MessagingService messagingService;

    @MessageMapping("/conversations/{conversationId}/send")
    public void sendViaStomp(
            @DestinationVariable Long conversationId,
            @Valid @Payload SendMessageRequest request,
            Principal principal
    ) {
        if (principal instanceof Authentication auth
                && auth.getPrincipal() instanceof CustomUserPrincipal userPrincipal) {
            messagingService.sendMessage(conversationId, userPrincipal, request);
        }
    }
}
