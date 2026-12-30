package com.skillbridge.monitoring;

import com.skillbridge.entity.ProjectFeature;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;

public final class FeatureDtos {
    private FeatureDtos() {}

    public record CreateFeatureRequest(
            @NotBlank @Size(max = 160) String title,
            String description,
            @NotBlank @Size(max = 80) String category,
            String priority,
            Long assignedFreelancerId,
            LocalDate startDate,
            LocalDate deadline
    ) {}

    public record UpdateFeatureRequest(
            @Size(max = 160) String title,
            String description,
            String priority,
            @Min(0) @Max(100) Integer progressPercent,
            String status,
            String testingStatus,
            LocalDate deadline
    ) {}

    public record RevisionRequest(@NotBlank String notes) {}

    public record FeatureResponse(
            Long id,
            Long projectId,
            Long assignedFreelancerId,
            String assignedFreelancerName,
            String title,
            String description,
            String category,
            String priority,
            LocalDate startDate,
            LocalDate deadline,
            LocalDate expectedCompletion,
            LocalDate actualCompletion,
            int progressPercent,
            String status,
            String testingStatus,
            boolean approvedByClient,
            String revisionNotes,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static FeatureResponse from(ProjectFeature f) {
            return new FeatureResponse(
                    f.getId(), f.getProject().getId(),
                    f.getAssignedFreelancer() != null ? f.getAssignedFreelancer().getId() : null,
                    f.getAssignedFreelancer() != null ? f.getAssignedFreelancer().getFullName() : null,
                    f.getTitle(), f.getDescription(), f.getCategory(), f.getPriority(),
                    f.getStartDate(), f.getDeadline(), f.getExpectedCompletion(), f.getActualCompletion(),
                    f.getProgressPercent(), f.getStatus(), f.getTestingStatus(),
                    f.isApprovedByClient(), f.getRevisionNotes(), f.getCreatedAt(), f.getUpdatedAt()
            );
        }
    }
}
