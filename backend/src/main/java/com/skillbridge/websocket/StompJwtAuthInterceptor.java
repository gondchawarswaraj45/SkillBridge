package com.skillbridge.websocket;

import com.skillbridge.entity.UserRole;
import com.skillbridge.repository.ConversationParticipantRepository;
import com.skillbridge.repository.ProjectMeetingRepository;
import com.skillbridge.security.CustomUserDetailsService;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.security.JwtService;
import com.skillbridge.security.ProjectAccessEvaluator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Enforces JWT authentication during STOMP CONNECT and checks conversation/project
 * ownership on SUBSCRIBE and SEND frames.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class StompJwtAuthInterceptor implements ChannelInterceptor {

    private static final Pattern CONV_TOPIC_PATTERN = Pattern.compile("^/(?:topic|app)/conversations/(\\d+)(?:/.*)?$");
    private static final Pattern PROJ_NOTIF_PATTERN = Pattern.compile("^/topic/projects/(\\d+)/notifications$");
    private static final Pattern MEETING_ROOM_PATTERN = Pattern.compile("^/(?:topic|app)/meetings/([a-zA-Z0-9-]+)(?:/.*)?$");

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final ConversationParticipantRepository participantRepo;
    private final ProjectMeetingRepository meetingRepo;
    private final ProjectAccessEvaluator projectAccessEvaluator;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        StompCommand command = accessor.getCommand();
        if (StompCommand.CONNECT.equals(command)) {
            authenticateConnect(accessor);
        } else if (StompCommand.SUBSCRIBE.equals(command) || StompCommand.SEND.equals(command)) {
            authorizeFrame(accessor, command);
        }
        return message;
    }

    private void authenticateConnect(StompHeaderAccessor accessor) {
        String token = extractBearerToken(accessor);
        if (token == null || !jwtService.isTokenValid(token)) {
            throw new MessageDeliveryException("Valid JWT Bearer token required for WebSocket CONNECT");
        }
        String email = jwtService.extractEmail(token);
        CustomUserPrincipal principal = (CustomUserPrincipal) userDetailsService.loadUserByUsername(email);
        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
        accessor.setUser(auth);
        log.debug("Authenticated STOMP session for user={} role={}", principal.getEmail(), principal.getRole());
    }

    private void authorizeFrame(StompHeaderAccessor accessor, StompCommand command) {
        if (!(accessor.getUser() instanceof Authentication auth)
                || !(auth.getPrincipal() instanceof CustomUserPrincipal principal)) {
            throw new MessageDeliveryException("Unauthenticated STOMP " + command.name() + " frame");
        }

        String dest = accessor.getDestination();
        if (dest == null) return;

        Matcher convMatcher = CONV_TOPIC_PATTERN.matcher(dest);
        if (convMatcher.matches()) {
            long convId = Long.parseLong(convMatcher.group(1));
            boolean isAdminRead = StompCommand.SUBSCRIBE.equals(command) && principal.getRole() == UserRole.ADMIN;
            if (!isAdminRead && !participantRepo.existsByConversationIdAndUserId(convId, principal.getId())) {
                throw new MessageDeliveryException("Access denied for conversation " + convId);
            }
            return;
        }

        Matcher projMatcher = PROJ_NOTIF_PATTERN.matcher(dest);
        if (projMatcher.matches() && StompCommand.SUBSCRIBE.equals(command)) {
            long projectId = Long.parseLong(projMatcher.group(1));
            if (!projectAccessEvaluator.canView(projectId, auth)) {
                throw new MessageDeliveryException("Access denied for project notifications " + projectId);
            }
            return;
        }

        Matcher meetMatcher = MEETING_ROOM_PATTERN.matcher(dest);
        if (meetMatcher.matches()) {
            String roomCode = meetMatcher.group(1);
            var meeting = meetingRepo.findByRoomCodeIgnoreCase(roomCode)
                    .orElseThrow(() -> new MessageDeliveryException("Meeting room not found: " + roomCode));
            Long projectId = meeting.getProject().getId();
            boolean allowed = StompCommand.SUBSCRIBE.equals(command)
                    ? projectAccessEvaluator.canView(projectId, auth)
                    : projectAccessEvaluator.isParticipant(projectId, auth);
            if (!allowed) {
                throw new MessageDeliveryException("Access denied for meeting room " + roomCode);
            }
        }
    }

    private String extractBearerToken(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader("Authorization");
        if (authHeader == null) authHeader = accessor.getFirstNativeHeader("authorization");
        if (authHeader != null && authHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return authHeader.substring(7).trim();
        }
        String rawToken = accessor.getFirstNativeHeader("token");
        return (rawToken != null && !rawToken.isBlank()) ? rawToken.trim() : null;
    }
}
