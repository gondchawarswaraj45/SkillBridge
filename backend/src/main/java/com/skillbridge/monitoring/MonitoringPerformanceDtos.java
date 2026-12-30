package com.skillbridge.monitoring;

import com.skillbridge.entity.ProjectHealthSnapshot;
import com.skillbridge.monitoring.DeliverableActivityDtos.ActivityDto;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class MonitoringPerformanceDtos {

    private MonitoringPerformanceDtos() {}

    public record EvmMetricsDto(
            BigDecimal bac,
            BigDecimal plannedValue,
            BigDecimal earnedValue,
            BigDecimal actualCost,
            BigDecimal scheduleVariance,
            BigDecimal costVariance,
            BigDecimal spi,
            BigDecimal cpi,
            BigDecimal estimateAtCompletion,
            String actualCostBasis,
            BigDecimal reportedActualExpenses,
            BigDecimal releasedPayments,
            int overallProgress,
            int timeElapsedPercent,
            int estimatedDelayDays,
            long delayedDaysPastDeadline,
            String scheduleInterpretation,
            String costInterpretation,
            LocalDate startDate,
            LocalDate revisedDeadline
    ) {}

    public record HealthSnapshotDto(
            Long id,
            Long projectId,
            String healthStatus,
            String healthLabel,
            int healthScore,
            int overallProgress,
            int timeElapsedPercent,
            int budgetUtilizedPercent,
            BigDecimal spi,
            BigDecimal cpi,
            List<String> reasons,
            Instant capturedAt
    ) {
        public static HealthSnapshotDto from(ProjectHealthSnapshot s, List<String> reasons) {
            return new HealthSnapshotDto(
                    s.getId(),
                    s.getProject().getId(),
                    s.getHealthStatus(),
                    labelFor(s.getHealthStatus()),
                    s.getHealthScore(),
                    s.getOverallProgress(),
                    s.getTimeElapsedPercent(),
                    s.getBudgetUtilizedPercent(),
                    s.getSpi(),
                    s.getCpi(),
                    reasons,
                    s.getCapturedAt()
            );
        }

        public static String labelFor(String status) {
            return switch (status) {
                case "GREEN" -> "Healthy";
                case "RED" -> "Critical";
                default -> "At Risk";
            };
        }
    }

    public record MonitoringDashboardResponse(
            Long projectId,
            String role,
            int overallProgress,
            int timeElapsedPercent,
            int budgetUtilizedPercent,
            int tasksCompleted,
            int totalTasks,
            int overdueTasks,
            int featuresCompleted,
            int totalFeatures,
            int milestonesCompleted,
            int totalMilestones,
            int openBugs,
            int criticalBugs,
            int qualityScore,
            int highRisksCount,
            int openIssuesCount,
            int pendingChangeRequests,
            int deliverablesCount,
            String healthStatus,
            String healthLabel,
            int healthScore,
            List<String> healthReasons,
            EvmMetricsDto evm,
            List<ActivityDto> recentActivities,
            Instant generatedAt
    ) {}

    public record EvmPerformanceResponse(
            Long projectId,
            String healthStatus,
            String healthLabel,
            int healthScore,
            List<String> healthReasons,
            EvmMetricsDto evm,
            List<HealthSnapshotDto> snapshots,
            Instant generatedAt
    ) {}
}
