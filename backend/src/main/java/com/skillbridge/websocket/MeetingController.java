package com.skillbridge.websocket;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.MeetingDtos.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/monitoring/meetings")
@RequiredArgsConstructor
@Tag(name = "Project Meetings & Summaries", description = "Schedule video rooms, capture summaries/action items, and convert items into tasks")
public class MeetingController {

    private final MeetingService meetingService;

    @GetMapping
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List scheduled and past project meetings with summaries")
    public ResponseEntity<ApiResponse<List<MeetingDto>>> listMeetings(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(meetingService.listMeetings(projectId)));
    }

    @PostMapping
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Schedule a project meeting and generate unique WebRTC room code (participant only)")
    public ResponseEntity<ApiResponse<MeetingDto>> scheduleMeeting(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ScheduleMeetingRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(meetingService.scheduleMeeting(projectId, principal, req), "Meeting scheduled"));
    }

    @PutMapping("/{meetingId}/status")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<MeetingDto>> updateStatus(
            @PathVariable Long projectId,
            @PathVariable Long meetingId,
            @Valid @RequestBody UpdateMeetingStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                meetingService.updateStatus(projectId, meetingId, req), "Meeting status updated"));
    }

    @GetMapping("/{meetingId}/summary")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    public ResponseEntity<ApiResponse<MeetingSummaryDto>> getSummary(
            @PathVariable Long projectId,
            @PathVariable Long meetingId
    ) {
        return ResponseEntity.ok(ApiResponse.success(meetingService.getSummary(projectId, meetingId)));
    }

    @PutMapping("/{meetingId}/summary")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Save or update meeting summary, decisions, and reviewable action items")
    public ResponseEntity<ApiResponse<MeetingSummaryDto>> saveSummary(
            @PathVariable Long projectId,
            @PathVariable Long meetingId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody SaveMeetingSummaryRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                meetingService.saveOrUpdateSummary(projectId, meetingId, principal, req),
                "Meeting summary saved"));
    }

    @PostMapping("/{meetingId}/summary/convert-task")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Convert a reviewed meeting action item into a tracked project task")
    public ResponseEntity<ApiResponse<ConvertedTaskResponse>> convertActionItemToTask(
            @PathVariable Long projectId,
            @PathVariable Long meetingId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ConvertActionItemRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        meetingService.convertActionItemToTask(projectId, meetingId, principal, req),
                        "Action item converted into project task"));
    }
}
