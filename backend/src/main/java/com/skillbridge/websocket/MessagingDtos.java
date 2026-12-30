package com.skillbridge.websocket;

import com.skillbridge.entity.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class MessagingDtos {

    private MessagingDtos() {}

    public record CreateConversationRequest(
            Long projectId,
            Long contractId,
            @Size(max = 200) String subject,
            Long participantUserId
    ) {}

    public record SendMessageRequest(
            @NotBlank String content,
            MessageType messageType,
            @Size(max = 512) String attachmentUrl
    ) {}

    public record ParticipantDto(
            Long userId,
            String fullName,
            String email,
            String role
    ) {
        public static ParticipantDto from(ConversationParticipant cp) {
            User u = cp.getUser();
            return new ParticipantDto(u.getId(), u.getFullName(), u.getEmail(), u.getRole().name());
        }
    }

    public record MessageDto(
            Long id,
            Long conversationId,
            Long senderId,
            String senderName,
            String senderRole,
            String content,
            String messageType,
            String attachmentUrl,
            boolean isRead,
            BigDecimal scamFlagScore,
            Instant createdAt
    ) {
        public static MessageDto from(Message m) {
            User s = m.getSender();
            return new MessageDto(
                    m.getId(),
                    m.getConversation().getId(),
                    s.getId(),
                    s.getFullName(),
                    s.getRole().name(),
                    m.getContent(),
                    m.getMessageType().name(),
                    m.getAttachmentUrl(),
                    m.isRead(),
                    m.getScamFlagScore(),
                    m.getCreatedAt()
            );
        }
    }

    public record ConversationDto(
            Long id,
            Long projectId,
            Long contractId,
            String subject,
            List<ParticipantDto> participants,
            MessageDto lastMessage,
            long unreadCount,
            Instant updatedAt
    ) {}

    public record NotificationDto(
            Long id,
            Long projectId,
            Long recipientUserId,
            String recipientRole,
            String category,
            String title,
            String message,
            boolean isRead,
            Instant createdAt
    ) {
        public static NotificationDto from(ProjectNotification n) {
            return new NotificationDto(
                    n.getId(),
                    n.getProject().getId(),
                    n.getRecipientUser() != null ? n.getRecipientUser().getId() : null,
                    n.getRecipientRole(),
                    n.getCategory(),
                    n.getTitle(),
                    n.getMessage(),
                    n.isRead(),
                    n.getCreatedAt()
            );
        }
    }

    public record UnreadCountResponse(long unreadCount) {}
}
