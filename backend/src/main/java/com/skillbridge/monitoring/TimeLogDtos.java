package com.skillbridge.monitoring;

import com.skillbridge.entity.TaskTimeLog;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public final class TimeLogDtos {
    private TimeLogDtos() {}

    public record LogTimeRequest(
            @NotNull Long taskId,
            @NotNull LocalDate workDate,
            @NotBlank String startTime,
            @NotBlank String endTime,
            @NotNull @Min(1) Integer durationMinutes,
            String description,
            Boolean billable
    ) {}

    public record ApproveTimeLogRequest(@NotNull Boolean approved) {}

    public record TimeLogResponse(
            Long id,
            Long projectId,
            Long taskId,
            String taskTitle,
            String freelancerName,
            LocalDate workDate,
            String startTime,
            String endTime,
            int durationMinutes,
            String description,
            boolean billable,
            String approvalStatus,
            Instant createdAt
    ) {
        public static TimeLogResponse from(TaskTimeLog t) {
            return new TimeLogResponse(
                    t.getId(), t.getProject().getId(), t.getTask().getId(), t.getTask().getTitle(),
                    t.getFreelancerName(), t.getWorkDate(), t.getStartTime(), t.getEndTime(),
                    t.getDurationMinutes(), t.getDescription(), t.isBillable(), t.getApprovalStatus(), t.getCreatedAt()
            );
        }
    }

    public record TimeSummaryResponse(
            Long projectId,
            int totalMinutes,
            BigDecimal totalHours,
            BigDecimal billableHours,
            LocalDate startDate,
            LocalDate expectedEndDate,
            long daysElapsed,
            long remainingDays,
            long delayedDays,
            Map<String, Integer> dailyMinutes,
            List<TimeLogResponse> logs
    ) {}
}
