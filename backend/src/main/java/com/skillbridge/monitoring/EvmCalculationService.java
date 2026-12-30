package com.skillbridge.monitoring;

import com.skillbridge.entity.*;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.monitoring.DeliverableActivityDtos.ActivityDto;
import com.skillbridge.monitoring.MonitoringPerformanceDtos.*;
import com.skillbridge.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Deterministic Earned Value Management (EVM) and Project Health engine.
 * Computations are derived strictly from live project entities and approved baseline.
 */
@Service
@RequiredArgsConstructor
public class EvmCalculationService {

    private static final BigDecimal HUNDRED = BigDecimal.valueOf(100);
    private static final BigDecimal MAX_INDEX = new BigDecimal("99.99");
    private static final BigDecimal MIN_INDEX = BigDecimal.ZERO;
    private static final Set<String> DONE_MILESTONE_STATUSES = Set.of("APPROVED", "PAID", "COMPLETED");

    private final ProjectRepository projectRepo;
    private final ProjectBaselineRepository baselineRepo;
    private final ProjectBudgetRepository budgetRepo;
    private final ProjectExpenseRepository expenseRepo;
    private final ProjectTaskRepository taskRepo;
    private final ProjectFeatureRepository featureRepo;
    private final ProjectMilestoneRepository milestoneRepo;
    private final ProjectBugRepository bugRepo;
    private final ProjectRiskRepository riskRepo;
    private final ProjectIssueRepository issueRepo;
    private final ProjectChangeRequestRepository changeRequestRepo;
    private final ProjectDeliverableRepository deliverableRepo;
    private final ProjectActivityRepository activityRepo;
    private final ProjectHealthSnapshotRepository snapshotRepo;
    private final QualityService qualityService;
    private final ObjectMapper objectMapper;

    public record ComputedMetrics(
            Project project,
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
            int healthScore,
            List<String> healthReasons,
            EvmMetricsDto evm
    ) {}

    @Transactional(readOnly = true)
    public MonitoringDashboardResponse getDashboard(Long projectId, String role) {
        ComputedMetrics m = compute(projectId, LocalDate.now(ZoneOffset.UTC));
        List<ActivityDto> recentActivities = activityRepo
                .findByProjectIdOrderByCreatedAtDescIdDesc(projectId, PageRequest.of(0, 10))
                .getContent().stream().map(ActivityDto::from).toList();

        return new MonitoringDashboardResponse(
                projectId,
                role,
                m.overallProgress(),
                m.timeElapsedPercent(),
                m.budgetUtilizedPercent(),
                m.tasksCompleted(),
                m.totalTasks(),
                m.overdueTasks(),
                m.featuresCompleted(),
                m.totalFeatures(),
                m.milestonesCompleted(),
                m.totalMilestones(),
                m.openBugs(),
                m.criticalBugs(),
                m.qualityScore(),
                m.highRisksCount(),
                m.openIssuesCount(),
                m.pendingChangeRequests(),
                m.deliverablesCount(),
                m.healthStatus(),
                HealthSnapshotDto.labelFor(m.healthStatus()),
                m.healthScore(),
                m.healthReasons(),
                m.evm(),
                recentActivities,
                Instant.now()
        );
    }

    @Transactional(readOnly = true)
    public EvmPerformanceResponse getPerformance(Long projectId) {
        ComputedMetrics m = compute(projectId, LocalDate.now(ZoneOffset.UTC));
        List<HealthSnapshotDto> snapshots = listSnapshots(projectId);
        return new EvmPerformanceResponse(
                projectId,
                m.healthStatus(),
                HealthSnapshotDto.labelFor(m.healthStatus()),
                m.healthScore(),
                m.healthReasons(),
                m.evm(),
                snapshots,
                Instant.now()
        );
    }

    @Transactional(readOnly = true)
    public List<HealthSnapshotDto> listSnapshots(Long projectId) {
        return snapshotRepo.findByProjectIdOrderByCapturedAtDescIdDesc(projectId).stream()
                .map(s -> HealthSnapshotDto.from(s, parseReasons(s.getReasonsJson())))
                .toList();
    }

    @Transactional
    public HealthSnapshotDto captureSnapshot(Long projectId) {
        ComputedMetrics m = compute(projectId, LocalDate.now(ZoneOffset.UTC));
        String reasonsJson = writeReasons(m.healthReasons());

        ProjectHealthSnapshot saved = snapshotRepo.save(ProjectHealthSnapshot.builder()
                .project(m.project())
                .healthStatus(m.healthStatus())
                .healthScore(m.healthScore())
                .overallProgress(m.overallProgress())
                .timeElapsedPercent(m.timeElapsedPercent())
                .budgetUtilizedPercent(m.budgetUtilizedPercent())
                .spi(m.evm().spi())
                .cpi(m.evm().cpi())
                .reasonsJson(reasonsJson)
                .build());
        return HealthSnapshotDto.from(saved, m.healthReasons());
    }

    @Transactional(readOnly = true)
    public ComputedMetrics compute(Long projectId, LocalDate today) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        Optional<ProjectBaseline> baselineOpt = baselineRepo.findByProjectId(projectId);
        Optional<ProjectBudget> budgetOpt = budgetRepo.findByProjectId(projectId);

        List<ProjectTask> tasks = taskRepo.findByProjectIdOrderByCreatedAtAsc(projectId).stream()
                .filter(t -> !"CANCELLED".equalsIgnoreCase(t.getStatus()))
                .toList();
        List<ProjectFeature> features = featureRepo.findByProjectIdOrderByCreatedAtAsc(projectId);
        List<ProjectMilestone> milestones = milestoneRepo.findByProjectIdOrderByMilestoneNumberAsc(projectId);
        List<ProjectExpense> expenses = expenseRepo.findByProjectIdOrderByExpenseDateDesc(projectId);
        List<ProjectRisk> risks = riskRepo.findByProjectIdOrderByRiskScoreDesc(projectId);
        List<ProjectIssue> issues = issueRepo.findByProjectIdOrderByCreatedAtDesc(projectId);
        List<ProjectChangeRequest> changeRequests = changeRequestRepo.findByProjectIdOrderByCreatedAtDesc(projectId);
        int deliverablesCount = deliverableRepo.findByProjectIdOrderByCreatedAtDescIdDesc(projectId).size();
        var qa = qualityService.getOverview(projectId);

        int tasksCompleted = (int) tasks.stream().filter(t -> "COMPLETED".equalsIgnoreCase(t.getStatus())).count();
        int overdueTasks = (int) tasks.stream()
                .filter(t -> !"COMPLETED".equalsIgnoreCase(t.getStatus())
                        && t.getExpectedEndDate() != null
                        && t.getExpectedEndDate().isBefore(today))
                .count();
        int featuresCompleted = (int) features.stream().filter(f -> "APPROVED".equalsIgnoreCase(f.getStatus())).count();
        int milestonesCompleted = (int) milestones.stream()
                .filter(ms -> DONE_MILESTONE_STATUSES.contains(ms.getStatus().toUpperCase()))
                .count();
        int highRisks = (int) risks.stream()
                .filter(r -> r.getRiskScore() >= 60 && !"RESOLVED".equalsIgnoreCase(r.getStatus()))
                .count();
        int openIssues = (int) issues.stream()
                .filter(i -> !"CLOSED".equalsIgnoreCase(i.getStatus()) && !"RESOLVED".equalsIgnoreCase(i.getStatus()))
                .count();
        int pendingCrs = (int) changeRequests.stream()
                .filter(cr -> !"APPROVED".equalsIgnoreCase(cr.getStatus()) && !"REJECTED".equalsIgnoreCase(cr.getStatus()))
                .count();

        int overallProgress = computeOverallProgress(project, tasks, features, milestones);

        // Timeline metrics from revised baseline (falling back to project dates)
        LocalDate startDate = baselineOpt.map(ProjectBaseline::getStartDate)
                .or(() -> Optional.ofNullable(project.getStartDate()))
                .orElse(project.getCreatedAt().atZone(ZoneOffset.UTC).toLocalDate());
        LocalDate revisedDeadline = baselineOpt.map(ProjectBaseline::getRevisedDeadline)
                .or(() -> Optional.ofNullable(project.getExpectedEndDate()))
                .orElse(startDate.plusDays(30));

        long totalDays = Math.max(1, ChronoUnit.DAYS.between(startDate, revisedDeadline));
        long rawElapsed = ChronoUnit.DAYS.between(startDate, today);
        long clampedElapsed = Math.max(0, Math.min(totalDays, rawElapsed));
        int timeElapsedPercent = (int) Math.round((clampedElapsed * 100.0) / totalDays);
        long delayedDaysPastDeadline = Math.max(0, ChronoUnit.DAYS.between(revisedDeadline, today));

        // Financial / EVM metrics
        BigDecimal bac = budgetOpt.map(ProjectBudget::getRevisedContractAmount)
                .or(() -> baselineOpt.map(ProjectBaseline::getRevisedContractAmount))
                .orElse(project.getBudgetMax() != null ? project.getBudgetMax() : BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal releasedPayments = budgetOpt.map(ProjectBudget::getReleasedAmount)
                .orElse(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        BigDecimal fundedAmount = budgetOpt.map(ProjectBudget::getFundedAmount)
                .orElse(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        BigDecimal reportedActualExpenses = expenses.stream()
                .map(ProjectExpense::getActualCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        boolean hasExpenses = reportedActualExpenses.compareTo(BigDecimal.ZERO) > 0;
        BigDecimal actualCost = hasExpenses ? reportedActualExpenses : releasedPayments;
        String actualCostBasis = hasExpenses ? "REPORTED_EXPENSES" : "RELEASED_PAYMENTS";

        int budgetUtilizedPercent = 0;
        if (bac.compareTo(BigDecimal.ZERO) > 0) {
            budgetUtilizedPercent = fundedAmount.max(actualCost)
                    .multiply(HUNDRED)
                    .divide(bac, 0, RoundingMode.HALF_UP)
                    .intValue();
        }

        BigDecimal plannedValue = bac.multiply(BigDecimal.valueOf(timeElapsedPercent))
                .divide(HUNDRED, 2, RoundingMode.HALF_UP);
        BigDecimal earnedValue = bac.multiply(BigDecimal.valueOf(overallProgress))
                .divide(HUNDRED, 2, RoundingMode.HALF_UP);
        BigDecimal scheduleVariance = earnedValue.subtract(plannedValue).setScale(2, RoundingMode.HALF_UP);
        BigDecimal costVariance = earnedValue.subtract(actualCost).setScale(2, RoundingMode.HALF_UP);

        BigDecimal spi = computeIndex(earnedValue, plannedValue);
        BigDecimal cpi = computeIndex(earnedValue, actualCost);
        BigDecimal eac = cpi.compareTo(BigDecimal.ZERO) > 0
                ? bac.divide(cpi, 2, RoundingMode.HALF_UP)
                : bac;

        int estimatedDelayDays = overallProgress < timeElapsedPercent
                ? (int) Math.round(((timeElapsedPercent - overallProgress) * (double) totalDays) / 100.0)
                : 0;

        String scheduleInterpretation = spi.compareTo(BigDecimal.ONE) < 0
                ? "Behind schedule (SPI " + spi + ")"
                : (spi.compareTo(BigDecimal.ONE) > 0 ? "Ahead of schedule (SPI " + spi + ")" : "On schedule (SPI 1.00)");
        String costInterpretation = cpi.compareTo(BigDecimal.ONE) < 0
                ? "Lower cost efficiency than planned (CPI " + cpi + ")"
                : (cpi.compareTo(BigDecimal.ONE) > 0 ? "Better cost efficiency than planned (CPI " + cpi + ")" : "On budget plan (CPI 1.00)");

        EvmMetricsDto evm = new EvmMetricsDto(
                bac, plannedValue, earnedValue, actualCost,
                scheduleVariance, costVariance, spi, cpi, eac,
                actualCostBasis, reportedActualExpenses, releasedPayments,
                overallProgress, timeElapsedPercent, estimatedDelayDays, delayedDaysPastDeadline,
                scheduleInterpretation, costInterpretation,
                startDate, revisedDeadline
        );

        // Explainable health scoring (GREEN / YELLOW / RED)
        int healthScore = 100;
        List<String> reasons = new ArrayList<>();

        if (spi.compareTo(new BigDecimal("0.75")) < 0) {
            healthScore -= 35;
            reasons.add("Critical schedule slippage (SPI " + spi + ")");
        } else if (spi.compareTo(new BigDecimal("0.90")) < 0) {
            healthScore -= 18;
            reasons.add("Behind planned schedule (SPI " + spi + ")");
        }

        if (cpi.compareTo(new BigDecimal("0.80")) < 0) {
            healthScore -= 30;
            reasons.add("Significant cost overrun risk (CPI " + cpi + ")");
        } else if (cpi.compareTo(new BigDecimal("0.95")) < 0) {
            healthScore -= 15;
            reasons.add("Cost efficiency below plan (CPI " + cpi + ")");
        }

        if (qa.criticalBugs() > 0) {
            healthScore -= Math.min(30, qa.criticalBugs() * 15);
            reasons.add(qa.criticalBugs() + " open critical bug(s)");
        }

        if (overdueTasks > 0) {
            healthScore -= Math.min(20, overdueTasks * 5);
            reasons.add(overdueTasks + " overdue task(s)");
        }

        if (highRisks > 0) {
            healthScore -= Math.min(15, highRisks * 5);
            reasons.add(highRisks + " high-severity open risk(s)");
        }

        if (budgetUtilizedPercent >= 90 && overallProgress < 80) {
            healthScore -= 15;
            reasons.add("High budget utilization (" + budgetUtilizedPercent + "%) ahead of progress (" + overallProgress + "%)");
        }

        healthScore = Math.max(0, Math.min(100, healthScore));

        String healthStatus;
        if (healthScore < 55
                || qa.criticalBugs() >= 2
                || spi.compareTo(new BigDecimal("0.70")) < 0
                || cpi.compareTo(new BigDecimal("0.75")) < 0) {
            healthStatus = "RED";
        } else if (healthScore >= 80
                && qa.criticalBugs() == 0
                && spi.compareTo(new BigDecimal("0.90")) >= 0
                && cpi.compareTo(new BigDecimal("0.90")) >= 0) {
            healthStatus = "GREEN";
        } else {
            healthStatus = "YELLOW";
        }

        if (reasons.isEmpty()) {
            reasons.add("Schedule, budget, and quality metrics are all within healthy thresholds.");
        }

        return new ComputedMetrics(
                project, overallProgress, timeElapsedPercent, budgetUtilizedPercent,
                tasksCompleted, tasks.size(), overdueTasks,
                featuresCompleted, features.size(),
                milestonesCompleted, milestones.size(),
                qa.openBugs(), qa.criticalBugs(), qa.qualityScore(),
                highRisks, openIssues, pendingCrs, deliverablesCount,
                healthStatus, healthScore, reasons, evm
        );
    }

    private int computeOverallProgress(
            Project project,
            List<ProjectTask> tasks,
            List<ProjectFeature> features,
            List<ProjectMilestone> milestones
    ) {
        double weightedSum = 0.0;
        double activeWeight = 0.0;

        if (!tasks.isEmpty()) {
            double avg = tasks.stream()
                    .mapToInt(t -> "COMPLETED".equalsIgnoreCase(t.getStatus()) ? 100 : clampPercent(t.getProgressPercent()))
                    .average().orElse(0.0);
            weightedSum += avg * 0.45;
            activeWeight += 0.45;
        }
        if (!features.isEmpty()) {
            double avg = features.stream()
                    .mapToInt(f -> "APPROVED".equalsIgnoreCase(f.getStatus()) ? 100 : clampPercent(f.getProgressPercent()))
                    .average().orElse(0.0);
            weightedSum += avg * 0.25;
            activeWeight += 0.25;
        }
        if (!milestones.isEmpty()) {
            double avg = milestones.stream()
                    .mapToInt(ms -> DONE_MILESTONE_STATUSES.contains(ms.getStatus().toUpperCase())
                            ? 100 : clampPercent(ms.getProgressPercent()))
                    .average().orElse(0.0);
            weightedSum += avg * 0.30;
            activeWeight += 0.30;
        }

        if (activeWeight <= 0.0) {
            return clampPercent(project.getOverallProgress());
        }
        return clampPercent((int) Math.round(weightedSum / activeWeight));
    }

    private BigDecimal computeIndex(BigDecimal numerator, BigDecimal denominator) {
        if (denominator.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ONE.setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal raw = numerator.divide(denominator, 2, RoundingMode.HALF_UP);
        if (raw.compareTo(MAX_INDEX) > 0) return MAX_INDEX;
        if (raw.compareTo(MIN_INDEX) < 0) return MIN_INDEX;
        return raw;
    }

    private int clampPercent(int value) {
        return Math.max(0, Math.min(100, value));
    }

    private String writeReasons(List<String> reasons) {
        try {
            return objectMapper.writeValueAsString(reasons);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private List<String> parseReasons(String json) {
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception ex) {
            return List.of();
        }
    }
}
