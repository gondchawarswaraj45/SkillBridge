package com.skillbridge.websocket;

import com.skillbridge.entity.ProjectMeeting;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class MeetingDtos {

    private MeetingDtos() {}

    public record ScheduleMeetingRequest(
            @NotBlank @Size(max = 180) String title,
            @NotNull Instant scheduledAt
    ) {}

    public record UpdateMeetingStatusRequest(
            @NotBlank String status
    ) {}

    public record ActionItemDto(
            @NotBlank String title,
            String assignee,
            LocalDate dueDate,
            String description
    ) {}

    public record SaveMeetingSummaryRequest(
            @NotBlank String summaryText,
            List<String> decisions,
            List<ActionItemDto> actionItems
    ) {}

    public record ConvertActionItemRequest(
            @NotNull Integer actionItemIndex,
            String overrideTitle
    ) {}

    public record MeetingSummaryDto(
            Long id,
            Long meetingId,
            String summaryText,
            List<String> decisions,
            List<ActionItemDto> actionItems,
            Instant generatedAt
    ) {}

    public record MeetingDto(
            Long id,
            Long projectId,
            String title,
            String roomCode,
            Instant scheduledAt,
            String status,
            MeetingSummaryDto summary
    ) {
        public static MeetingDto from(ProjectMeeting m, MeetingSummaryDto summary) {
            return new MeetingDto(
                    m.getId(),
                    m.getProject().getId(),
                    m.getTitle(),
                    m.getRoomCode(),
                    m.getScheduledAt(),
                    m.getStatus(),
                    summary
            );
        }
    }

    public record ConvertedTaskResponse(
            Long taskId,
            String title,
            String status,
            Long meetingId
    ) {}

    /**
     * WebRTC signaling envelope relayed over STOMP /app/meetings/{roomCode}/signal -> /topic/meetings/{roomCode}.
     * senderUserId, senderName, and timestamp are stamped server-side from the authenticated JWT session.
     */
    public record WebRtcSignalMessage(
            @NotBlank String type,
            String sdp,
            String candidate,
            String sdpMid,
            Integer sdpMLineIndex,
            Long targetUserId,
            Long senderUserId,
            String senderName,
            Instant timestamp
    ) {}
}
