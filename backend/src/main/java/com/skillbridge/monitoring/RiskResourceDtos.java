package com.skillbridge.monitoring;

import com.skillbridge.entity.ProjectIssue;
import com.skillbridge.entity.ProjectRisk;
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

public final class RiskResourceDtos {
    private RiskResourceDtos() {}

    public record CreateRiskRequest(
            @NotBlank @Size(max = 180) String title,
            @NotBlank String description,
            @NotBlank String category,
            @NotBlank String probability,
            @NotBlank String impact,
            String responsiblePerson,
            String mitigationPlan
    ) {}

    public record CreateIssueRequest(
            @NotBlank @Size(max = 180) String title,
            @NotBlank String description,
            @NotBlank String priority,
            String assignedPerson,
            LocalDate resolutionDeadline
    ) {}

    public record UpdateStatusRequest(@NotBlank String status, String notes) {}

    public record CreateResourceRequest(
            @NotBlank @Size(max = 120) String memberName,
            @NotBlank @Size(max = 120) String roleTitle,
            Long userId,
            @Min(0) @Max(100) Integer availabilityPercent,
            @Min(1) Integer weeklyCapacityHours
    ) {}

    public record AssignTaskRequest(
            @NotNull Long resourceId,
            @NotNull Long taskId,
            @NotNull @DecimalMin("0.5") BigDecimal allocatedHours
    ) {}

    public record RiskDto(
            Long id, String title, String description, String category, String probability,
            String impact, int riskScore, String responsiblePerson, String mitigationPlan,
            String status, Instant createdAt
    ) {
        public static RiskDto from(ProjectRisk r) {
            return new RiskDto(
                    r.getId(), r.getTitle(), r.getDescription(), r.getCategory(), r.getProbability(),
                    r.getImpact(), r.getRiskScore(), r.getResponsiblePerson(), r.getMitigationPlan(),
                    r.getStatus(), r.getCreatedAt()
            );
        }
    }

    public record IssueDto(
            Long id, String title, String description, String reportedBy, String priority,
            String assignedPerson, LocalDate resolutionDeadline, String resolutionNotes,
            String status, Instant createdAt
    ) {
        public static IssueDto from(ProjectIssue i) {
            return new IssueDto(
                    i.getId(), i.getTitle(), i.getDescription(), i.getReportedBy(), i.getPriority(),
                    i.getAssignedPerson(), i.getResolutionDeadline(), i.getResolutionNotes(),
                    i.getStatus(), i.getCreatedAt()
            );
        }
    }

    public record ResourceUtilizationDto(
            Long id, String memberName, String roleTitle, int availabilityPercent,
            int weeklyCapacityHours, BigDecimal allocatedHours, int utilizationPercent,
            int assignedTasksCount
    ) {}

    public record RiskOverviewResponse(
            Long projectId,
            int highRisksCount,
            int openIssuesCount,
            List<RiskDto> risks,
            List<IssueDto> issues
    ) {}
}
