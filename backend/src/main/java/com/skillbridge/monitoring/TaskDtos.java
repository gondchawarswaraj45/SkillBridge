package com.skillbridge.monitoring;

import com.skillbridge.entity.ProjectTask;
import com.skillbridge.entity.TaskAttachment;
import com.skillbridge.entity.TaskComment;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class TaskDtos {
    private TaskDtos() {}

    public record CreateTaskRequest(
            @NotBlank @Size(max = 180) String title,
            String description,
            Long featureId,
            Long assignedUserId,
            String assignedPerson,
            String priority,
            LocalDate expectedStartDate,
            LocalDate expectedEndDate,
            @Min(1) Integer expectedDurationDays,
            @DecimalMin("0.0") BigDecimal estimatedHours,
            String recurring,
            List<Long> dependsOnTaskIds
    ) {}

    public record UpdateTaskStatusRequest(
            @NotBlank String status,
            @Min(0) @Max(100) Integer progressPercent
    ) {}

    public record AddDependencyRequest(@NotNull Long dependsOnTaskId) {}

    public record AddCommentRequest(@NotBlank String commentText) {}

    public record AddAttachmentRequest(
            @NotBlank @Size(max = 255) String fileName,
            @NotBlank @Size(max = 512) String fileUrl,
            String fileSize
    ) {}

    public record TaskCommentDto(Long id, String authorName, String authorRole, String commentText, Instant createdAt) {
        public static TaskCommentDto from(TaskComment c) {
            return new TaskCommentDto(c.getId(), c.getAuthorName(), c.getAuthorRole(), c.getCommentText(), c.getCreatedAt());
        }
    }

    public record TaskAttachmentDto(Long id, String fileName, String fileUrl, String fileSize, Instant uploadedAt) {
        public static TaskAttachmentDto from(TaskAttachment a) {
            return new TaskAttachmentDto(a.getId(), a.getFileName(), a.getFileUrl(), a.getFileSize(), a.getUploadedAt());
        }
    }

    public record TaskResponse(
            Long id,
            Long projectId,
            Long featureId,
            Long assignedUserId,
            String assignedPerson,
            String title,
            String description,
            String priority,
            LocalDate expectedStartDate,
            LocalDate expectedEndDate,
            LocalDate actualStartDate,
            LocalDate actualEndDate,
            int expectedDurationDays,
            int actualDurationDays,
            BigDecimal estimatedHours,
            BigDecimal actualHours,
            int progressPercent,
            String status,
            String recurring,
            List<Long> dependsOnTaskIds,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static TaskResponse from(ProjectTask t, List<Long> depIds) {
            return new TaskResponse(
                    t.getId(), t.getProject().getId(),
                    t.getFeature() != null ? t.getFeature().getId() : null,
                    t.getAssignedUser() != null ? t.getAssignedUser().getId() : null,
                    t.getAssignedPerson(), t.getTitle(), t.getDescription(), t.getPriority(),
                    t.getExpectedStartDate(), t.getExpectedEndDate(), t.getActualStartDate(), t.getActualEndDate(),
                    t.getExpectedDurationDays(), t.getActualDurationDays(),
                    t.getEstimatedHours(), t.getActualHours(),
                    t.getProgressPercent(), t.getStatus(), t.getRecurring(),
                    depIds, t.getCreatedAt(), t.getUpdatedAt()
            );
        }
    }
}
