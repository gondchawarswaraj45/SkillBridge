package com.skillbridge.websocket;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.MeetingDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MeetingService {

    private static final Set<String> ALLOWED_STATUSES = Set.of("UPCOMING", "LIVE", "COMPLETED", "CANCELLED");

    private final ProjectMeetingRepository meetingRepo;
    private final MeetingSummaryRepository summaryRepo;
    private final ProjectRepository projectRepo;
    private final ProjectActivityRepository activityRepo;
    private final ProjectTaskRepository taskRepo;
    private final UserRepository userRepo;
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public List<MeetingDto> listMeetings(Long projectId) {
        return meetingRepo.findByProjectIdOrderByScheduledAtDescIdDesc(projectId).stream()
                .map(m -> MeetingDto.from(m, loadSummaryDto(m.getId())))
                .toList();
    }

    @Transactional
    public MeetingDto scheduleMeeting(Long projectId, CustomUserPrincipal principal, ScheduleMeetingRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User actor = userRepo.findById(principal.getId()).orElse(null);

        String roomCode = "sb-" + projectId + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        ProjectMeeting saved = meetingRepo.save(ProjectMeeting.builder()
                .project(project)
                .title(req.title().trim())
                .roomCode(roomCode)
                .scheduledAt(req.scheduledAt())
                .status("UPCOMING")
                .build());

        activityRepo.save(ProjectActivity.builder()
                .project(project)
                .actorUser(actor)
                .activityKind("MEETING_SCHEDULED")
                .actorName(principal.getFullName())
                .actorRole(principal.getRole().name())
                .summary("Scheduled meeting \"" + saved.getTitle() + "\" (room " + roomCode + ")")
                .build());

        // Notify the other party of the project
        User counterpart = (project.getClient() != null && project.getClient().getId().equals(principal.getId()))
                ? project.getFreelancer()
                : project.getClient();
        if (counterpart != null) {
            notificationService.pushProjectNotification(
                    projectId,
                    counterpart.getId(),
                    counterpart.getRole().name(),
                    "MEETING",
                    "Meeting Scheduled: " + saved.getTitle(),
                    principal.getFullName() + " scheduled a meeting at " + saved.getScheduledAt()
            );
        }

        return MeetingDto.from(saved, null);
    }

    @Transactional
    public MeetingDto updateStatus(Long projectId, Long meetingId, UpdateMeetingStatusRequest req) {
        ProjectMeeting meeting = findMeetingForProject(projectId, meetingId);
        String nextStatus = req.status().trim().toUpperCase();
        if (!ALLOWED_STATUSES.contains(nextStatus)) {
            throw new BadRequestException("Unsupported meeting status: " + nextStatus);
        }
        meeting.setStatus(nextStatus);
        ProjectMeeting saved = meetingRepo.save(meeting);
        return MeetingDto.from(saved, loadSummaryDto(saved.getId()));
    }

    @Transactional(readOnly = true)
    public MeetingSummaryDto getSummary(Long projectId, Long meetingId) {
        findMeetingForProject(projectId, meetingId);
        return summaryRepo.findByMeetingId(meetingId)
                .map(this::toSummaryDto)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not yet created for meeting: " + meetingId));
    }

    @Transactional
    public MeetingSummaryDto saveOrUpdateSummary(
            Long projectId,
            Long meetingId,
            CustomUserPrincipal principal,
            SaveMeetingSummaryRequest req
    ) {
        ProjectMeeting meeting = findMeetingForProject(projectId, meetingId);
        List<String> decisions = req.decisions() != null ? req.decisions() : List.of();
        List<ActionItemDto> items = req.actionItems() != null ? req.actionItems() : List.of();

        MeetingSummary summary = summaryRepo.findByMeetingId(meetingId)
                .orElseGet(() -> MeetingSummary.builder().meeting(meeting).build());
        summary.setSummaryText(req.summaryText().trim());
        summary.setDecisionsJson(writeJson(decisions));
        summary.setActionItemsJson(writeJson(items));
        summary.setGeneratedAt(Instant.now());

        MeetingSummary saved = summaryRepo.save(summary);

        User actor = userRepo.findById(principal.getId()).orElse(null);
        activityRepo.save(ProjectActivity.builder()
                .project(meeting.getProject())
                .actorUser(actor)
                .activityKind("MEETING_SUMMARY_SAVED")
                .actorName(principal.getFullName())
                .actorRole(principal.getRole().name())
                .summary("Saved meeting summary for \"" + meeting.getTitle() + "\" with " + items.size() + " action item(s)")
                .build());

        return toSummaryDto(saved);
    }

    @Transactional
    public ConvertedTaskResponse convertActionItemToTask(
            Long projectId,
            Long meetingId,
            CustomUserPrincipal principal,
            ConvertActionItemRequest req
    ) {
        ProjectMeeting meeting = findMeetingForProject(projectId, meetingId);
        MeetingSummary summary = summaryRepo.findByMeetingId(meetingId)
                .orElseThrow(() -> new ResourceNotFoundException("Summary not found for meeting: " + meetingId));

        List<ActionItemDto> items = readActionItems(summary.getActionItemsJson());
        int idx = req.actionItemIndex();
        if (idx < 0 || idx >= items.size()) {
            throw new BadRequestException("Action item index out of range: " + idx);
        }
        ActionItemDto item = items.get(idx);
        String taskTitle = (req.overrideTitle() != null && !req.overrideTitle().isBlank())
                ? req.overrideTitle().trim()
                : item.title().trim();

        ProjectTask created = taskRepo.save(ProjectTask.builder()
                .project(meeting.getProject())
                .title(taskTitle)
                .description(item.description() != null ? item.description() : "Created from meeting: " + meeting.getTitle())
                .assignedPerson(item.assignee())
                .expectedEndDate(item.dueDate())
                .priority("MEDIUM")
                .status("TODO")
                .progressPercent(0)
                .build());

        User actor = userRepo.findById(principal.getId()).orElse(null);
        activityRepo.save(ProjectActivity.builder()
                .project(meeting.getProject())
                .actorUser(actor)
                .activityKind("MEETING_ACTION_CONVERTED")
                .actorName(principal.getFullName())
                .actorRole(principal.getRole().name())
                .summary("Converted meeting action item \"" + taskTitle + "\" into task #" + created.getId())
                .build());

        return new ConvertedTaskResponse(created.getId(), created.getTitle(), created.getStatus(), meetingId);
    }

    private ProjectMeeting findMeetingForProject(Long projectId, Long meetingId) {
        ProjectMeeting m = meetingRepo.findById(meetingId)
                .orElseThrow(() -> new ResourceNotFoundException("Meeting not found: " + meetingId));
        if (!m.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Meeting does not belong to project " + projectId);
        }
        return m;
    }

    private MeetingSummaryDto loadSummaryDto(Long meetingId) {
        return summaryRepo.findByMeetingId(meetingId).map(this::toSummaryDto).orElse(null);
    }

    private MeetingSummaryDto toSummaryDto(MeetingSummary s) {
        return new MeetingSummaryDto(
                s.getId(),
                s.getMeeting().getId(),
                s.getSummaryText(),
                readStrings(s.getDecisionsJson()),
                readActionItems(s.getActionItemsJson()),
                s.getGeneratedAt()
        );
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private List<String> readStrings(String json) {
        try {
            return json == null ? List.of() : objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return List.of();
        }
    }

    private List<ActionItemDto> readActionItems(String json) {
        try {
            return json == null ? List.of() : objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return List.of();
        }
    }
}
