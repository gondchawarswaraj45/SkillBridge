package com.skillbridge.monitoring;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.monitoring.TimeLogDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TimeLogService {

    private final TaskTimeLogRepository timeLogRepo;
    private final ProjectRepository projectRepo;
    private final ProjectTaskRepository taskRepo;
    private final UserRepository userRepo;

    @Transactional(readOnly = true)
    public TimeSummaryResponse getSummary(Long projectId) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        List<TaskTimeLog> logs = timeLogRepo.findByProjectIdOrderByWorkDateDescCreatedAtDesc(projectId);

        int totalMinutes = 0;
        int billableMinutes = 0;
        Map<String, Integer> daily = new LinkedHashMap<>();

        for (TaskTimeLog l : logs) {
            totalMinutes += l.getDurationMinutes();
            if (l.isBillable()) billableMinutes += l.getDurationMinutes();
            daily.merge(l.getWorkDate().toString(), l.getDurationMinutes(), Integer::sum);
        }

        LocalDate today = LocalDate.now();
        long elapsed = project.getStartDate() != null ? Math.max(0, ChronoUnit.DAYS.between(project.getStartDate(), today)) : 0;
        long remaining = project.getExpectedEndDate() != null ? ChronoUnit.DAYS.between(today, project.getExpectedEndDate()) : 0;
        long delayed = remaining < 0 ? Math.abs(remaining) : 0;

        return new TimeSummaryResponse(
                projectId,
                totalMinutes,
                toHours(totalMinutes),
                toHours(billableMinutes),
                project.getStartDate(),
                project.getExpectedEndDate(),
                elapsed,
                Math.max(0, remaining),
                delayed,
                daily,
                logs.stream().map(TimeLogResponse::from).toList()
        );
    }

    @Transactional
    public TimeLogResponse logTime(Long projectId, CustomUserPrincipal principal, LogTimeRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        ProjectTask task = taskRepo.findById(req.taskId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + req.taskId()));
        if (!task.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Task does not belong to project " + projectId);
        }
        User fl = userRepo.findById(principal.getId()).orElse(null);
        boolean isBillable = req.billable() == null || req.billable();
        String approvalStatus = project.getContractModel() == ContractModel.HOURLY ? "PENDING" : "APPROVED";

        TaskTimeLog saved = timeLogRepo.save(TaskTimeLog.builder()
                .project(project)
                .task(task)
                .freelancer(fl)
                .freelancerName(principal.getFullName())
                .workDate(req.workDate())
                .startTime(req.startTime().trim())
                .endTime(req.endTime().trim())
                .durationMinutes(req.durationMinutes())
                .description(req.description())
                .billable(isBillable)
                .approvalStatus(approvalStatus)
                .build());

        BigDecimal addedHours = toHours(req.durationMinutes());
        task.setActualHours(task.getActualHours().add(addedHours));
        taskRepo.save(task);
        return TimeLogResponse.from(saved);
    }

    @Transactional
    public TimeLogResponse approveLog(Long projectId, Long logId, ApproveTimeLogRequest req) {
        TaskTimeLog log = timeLogRepo.findById(logId)
                .orElseThrow(() -> new ResourceNotFoundException("Time log not found: " + logId));
        if (!log.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Time log does not belong to project " + projectId);
        }
        log.setApprovalStatus(req.approved() ? "APPROVED" : "REJECTED");
        return TimeLogResponse.from(timeLogRepo.save(log));
    }

    private BigDecimal toHours(int minutes) {
        return BigDecimal.valueOf(minutes)
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);
    }
}
