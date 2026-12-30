package com.skillbridge.websocket;

import com.skillbridge.websocket.MessagingDtos.MessageDto;
import com.skillbridge.websocket.MessagingDtos.NotificationDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

/**
 * Broadcasts persisted chat messages and live project/user notifications over STOMP.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class RealtimePublisher {

    private final SimpMessagingTemplate messagingTemplate;

    public void publishMessage(MessageDto message) {
        try {
            messagingTemplate.convertAndSend("/topic/conversations/" + message.conversationId(), message);
        } catch (Exception ex) {
            log.warn("STOMP broadcast failed for conversation {}: {}", message.conversationId(), ex.getMessage());
        }
    }

    public void publishNotification(String recipientEmail, NotificationDto notification) {
        try {
            if (recipientEmail != null && !recipientEmail.isBlank()) {
                messagingTemplate.convertAndSendToUser(recipientEmail, "/queue/notifications", notification);
            }
            messagingTemplate.convertAndSend("/topic/projects/" + notification.projectId() + "/notifications", notification);
        } catch (Exception ex) {
            log.warn("STOMP notification push failed for project {}: {}", notification.projectId(), ex.getMessage());
        }
    }
}
