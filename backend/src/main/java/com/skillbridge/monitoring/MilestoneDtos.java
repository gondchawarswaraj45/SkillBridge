package com.skillbridge.monitoring;

import com.skillbridge.entity.MilestoneApproval;
import com.skillbridge.entity.MilestoneDeliverable;
import com.skillbridge.entity.ProjectMilestone;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class MilestoneDtos {
    private MilestoneDtos() {}

    public record CreateMilestoneRequest(
            @NotBlank @Size(max = 180) String title,
            String description,
            @NotNull @DecimalMin("1.0") BigDecimal budget,
            @NotNull LocalDate deadline,
            @Min(1) Integer expectedDurationDays
    ) {}

    public record SubmitMilestoneRequest(
            @NotBlank String notes,
            @Size(max = 512) String githubUrl,
            @Size(max = 512) String demoUrl
    ) {}

    public record MilestoneRevisionRequest(@NotBlank String notes) {}

    public record MilestoneDeliverableDto(Long id, String notes, String githubUrl, String demoUrl, String submittedBy, Instant submittedAt) {
        public static MilestoneDeliverableDto from(MilestoneDeliverable d) {
            return new MilestoneDeliverableDto(d.getId(), d.getNotes(), d.getGithubUrl(), d.getDemoUrl(), d.getSubmittedBy(), d.getSubmittedAt());
        }
    }

    public record MilestoneApprovalDto(Long id, String reviewerName, String decision, String notes, Instant decidedAt) {
        public static MilestoneApprovalDto from(MilestoneApproval a) {
            return new MilestoneApprovalDto(a.getId(), a.getReviewerName(), a.getDecision(), a.getNotes(), a.getDecidedAt());
        }
    }

    public record MilestoneResponse(
            Long id,
            Long projectId,
            int milestoneNumber,
            String title,
            String description,
            BigDecimal budget,
            LocalDate deadline,
            int expectedDurationDays,
            int actualDurationDays,
            int progressPercent,
            String paymentStatus,
            String status,
            Instant createdAt,
            List<MilestoneDeliverableDto> submissions,
            List<MilestoneApprovalDto> approvals
    ) {
        public static MilestoneResponse from(ProjectMilestone m, List<MilestoneDeliverable> subs, List<MilestoneApproval> apps) {
            return new MilestoneResponse(
                    m.getId(), m.getProject().getId(), m.getMilestoneNumber(), m.getTitle(),
                    m.getDescription(), m.getBudget(), m.getDeadline(), m.getExpectedDurationDays(),
                    m.getActualDurationDays(), m.getProgressPercent(), m.getPaymentStatus(), m.getStatus(),
                    m.getCreatedAt(),
                    subs.stream().map(MilestoneDeliverableDto::from).toList(),
                    apps.stream().map(MilestoneApprovalDto::from).toList()
            );
        }
    }
}
