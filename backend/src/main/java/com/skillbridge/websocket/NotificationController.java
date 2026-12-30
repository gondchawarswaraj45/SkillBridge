package com.skillbridge.websocket;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.MessagingDtos.NotificationDto;
import com.skillbridge.websocket.MessagingDtos.UnreadCountResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "In-app & real-time STOMP notification inbox")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/notifications")
    @Operation(summary = "Get authenticated user's paginated notifications")
    public ResponseEntity<ApiResponse<PageResponse<NotificationDto>>> getMyNotifications(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                notificationService.getMyNotifications(principal.getId(), page, size)));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<ApiResponse<UnreadCountResponse>> getUnreadCount(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(notificationService.getUnreadCount(principal.getId())));
    }

    @PutMapping("/notifications/{notificationId}/read")
    public ResponseEntity<ApiResponse<NotificationDto>> markRead(
            @PathVariable Long notificationId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                notificationService.markRead(notificationId, principal.getId()), "Notification marked read"));
    }

    @PutMapping("/notifications/read-all")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> markAllRead(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        int updated = notificationService.markAllRead(principal.getId());
        return ResponseEntity.ok(ApiResponse.success(Map.of("markedRead", updated), "All notifications marked read"));
    }

    @GetMapping("/projects/{projectId}/notifications")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List notifications scoped to a project (participant or read-only Admin)")
    public ResponseEntity<ApiResponse<PageResponse<NotificationDto>>> getProjectNotifications(
            @PathVariable Long projectId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                notificationService.getProjectNotifications(projectId, page, size)));
    }
}
