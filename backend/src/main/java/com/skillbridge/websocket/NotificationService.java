package com.skillbridge.websocket;

import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.Project;
import com.skillbridge.entity.ProjectNotification;
import com.skillbridge.entity.User;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.repository.ProjectNotificationRepository;
import com.skillbridge.repository.ProjectRepository;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.websocket.MessagingDtos.NotificationDto;
import com.skillbridge.websocket.MessagingDtos.UnreadCountResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final ProjectNotificationRepository notificationRepo;
    private final ProjectRepository projectRepo;
    private final UserRepository userRepo;
    private final RealtimePublisher realtimePublisher;

    @Transactional(readOnly = true)
    public PageResponse<NotificationDto> getMyNotifications(Long userId, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100));
        Page<ProjectNotification> rows = notificationRepo.findByRecipientUserIdOrderByCreatedAtDescIdDesc(userId, pageable);
        return PageResponse.from(rows, NotificationDto::from);
    }

    @Transactional(readOnly = true)
    public PageResponse<NotificationDto> getProjectNotifications(Long projectId, int page, int size) {
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100));
        Page<ProjectNotification> rows = notificationRepo.findByProjectIdOrderByCreatedAtDescIdDesc(projectId, pageable);
        return PageResponse.from(rows, NotificationDto::from);
    }

    @Transactional(readOnly = true)
    public UnreadCountResponse getUnreadCount(Long userId) {
        return new UnreadCountResponse(notificationRepo.countByRecipientUserIdAndIsReadFalse(userId));
    }

    @Transactional
    public NotificationDto markRead(Long notificationId, Long userId) {
        ProjectNotification n = notificationRepo.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + notificationId));
        if (n.getRecipientUser() == null || !n.getRecipientUser().getId().equals(userId)) {
            throw new ForbiddenException("Cannot modify another user's notification");
        }
        n.setRead(true);
        return NotificationDto.from(notificationRepo.save(n));
    }

    @Transactional
    public int markAllRead(Long userId) {
        return notificationRepo.markAllReadForUser(userId);
    }

    @Transactional
    public NotificationDto pushProjectNotification(
            Long projectId,
            Long recipientUserId,
            String recipientRole,
            String category,
            String title,
            String message
    ) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User recipient = recipientUserId != null ? userRepo.findById(recipientUserId).orElse(null) : null;

        ProjectNotification saved = notificationRepo.save(ProjectNotification.builder()
                .project(project)
                .recipientUser(recipient)
                .recipientRole(recipientRole)
                .category(category)
                .title(title)
                .message(message)
                .isRead(false)
                .build());

        NotificationDto dto = NotificationDto.from(saved);
        realtimePublisher.publishNotification(recipient != null ? recipient.getEmail() : null, dto);
        return dto;
    }
}
