package com.skillbridge.websocket;

import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.MeetingDtos.WebRtcSignalMessage;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.time.Instant;
import java.util.Set;

/**
 * Authenticated WebRTC SDP/ICE signaling relay over STOMP.
 * Access to roomCode is verified upstream in StompJwtAuthInterceptor.
 */
@Slf4j
@Controller
@RequiredArgsConstructor
public class MeetingSignalingController {

    private static final Set<String> VALID_SIGNALS = Set.of(
            "OFFER", "ANSWER", "ICE_CANDIDATE", "JOIN", "LEAVE"
    );

    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/meetings/{roomCode}/signal")
    public void relaySignal(
            @DestinationVariable String roomCode,
            @Valid @Payload WebRtcSignalMessage incoming,
            Principal principal
    ) {
        if (!(principal instanceof Authentication auth)
                || !(auth.getPrincipal() instanceof CustomUserPrincipal user)) {
            return;
        }
        String type = incoming.type().trim().toUpperCase();
        if (!VALID_SIGNALS.contains(type)) {
            log.warn("Ignored unsupported WebRTC signal type '{}' from user={}", type, user.getId());
            return;
        }

        // Stamp verified identity server-side (never trust client-supplied senderUserId/senderName)
        WebRtcSignalMessage stamped = new WebRtcSignalMessage(
                type,
                incoming.sdp(),
                incoming.candidate(),
                incoming.sdpMid(),
                incoming.sdpMLineIndex(),
                incoming.targetUserId(),
                user.getId(),
                user.getFullName(),
                Instant.now()
        );
        messagingTemplate.convertAndSend("/topic/meetings/" + roomCode, stamped);
    }
}
