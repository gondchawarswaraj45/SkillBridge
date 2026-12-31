package com.skillbridge.integration.ai;

import com.skillbridge.entity.*;
import com.skillbridge.monitoring.BudgetDtos.BudgetOverviewResponse;
import com.skillbridge.monitoring.BudgetService;
import com.skillbridge.monitoring.EvmCalculationService;
import com.skillbridge.monitoring.EvmCalculationService.ComputedMetrics;
import com.skillbridge.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import java.util.Set;

/**
 * Read-only grounded monitoring tools queried by the AI Project Assistant.
 * Intentionally exposes NO mutating, contract-editing, approval, or payout tools.
 */
@Component
@RequiredArgsConstructor
public class ProjectMonitoringTools {

    private static final Set<String> DONE_MS = Set.of("APPROVED", "PAID", "COMPLETED");

    private final EvmCalculationService evmService;
    private final BudgetService budgetService;
    private final ProjectFeatureRepository featureRepo;
    private final ProjectTaskRepository taskRepo;
    private final ProjectMilestoneRepository milestoneRepo;
    private final ProjectRiskRepository riskRepo;
    private final ProjectIssueRepository issueRepo;

    @Transactional(readOnly = true)
    public ComputedMetrics getHealthAndEvmTool(Long projectId) {
        return evmService.compute(projectId, LocalDate.now(ZoneOffset.UTC));
    }

    @Transactional(readOnly = true)
    public Optional<BudgetOverviewResponse> getBudgetSnapshotTool(Long projectId) {
        try {
            return Optional.of(budgetService.getOverview(projectId));
        } catch (Exception ex) {
            return Optional.empty();
        }
    }

    @Transactional(readOnly = true)
    public List<String> getIncompleteFeaturesTool(Long projectId) {
        return featureRepo.findByProjectIdOrderByCreatedAtAsc(projectId).stream()
                .filter(f -> !"APPROVED".equalsIgnoreCase(f.getStatus()))
                .map(f -> f.getTitle() + " (" + f.getStatus() + ", " + f.getProgressPercent() + "%)")
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getBlockedAndOverdueTasksTool(Long projectId) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        return taskRepo.findByProjectIdOrderByCreatedAtAsc(projectId).stream()
                .filter(t -> !"COMPLETED".equalsIgnoreCase(t.getStatus()) && !"CANCELLED".equalsIgnoreCase(t.getStatus()))
                .filter(t -> "BLOCKED".equalsIgnoreCase(t.getStatus())
                        || (t.getExpectedEndDate() != null && t.getExpectedEndDate().isBefore(today)))
                .map(t -> t.getTitle() + " [" + t.getStatus()
                        + (t.getExpectedEndDate() != null ? ", due " + t.getExpectedEndDate() : "") + "]")
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getAttentionMilestonesTool(Long projectId) {
        return milestoneRepo.findByProjectIdOrderByMilestoneNumberAsc(projectId).stream()
                .filter(ms -> !DONE_MS.contains(ms.getStatus().toUpperCase()))
                .map(ms -> "#" + ms.getMilestoneNumber() + " " + ms.getTitle()
                        + " (" + ms.getStatus() + ", payment=" + ms.getPaymentStatus() + ", due " + ms.getDeadline() + ")")
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getTopRisksTool(Long projectId) {
        return riskRepo.findByProjectIdOrderByRiskScoreDesc(projectId).stream()
                .filter(r -> !"RESOLVED".equalsIgnoreCase(r.getStatus()))
                .limit(5)
                .map(r -> r.getTitle() + " (score=" + r.getRiskScore() + ", " + r.getCategory() + ")")
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getOpenIssuesTool(Long projectId) {
        return issueRepo.findByProjectIdOrderByCreatedAtDesc(projectId).stream()
                .filter(i -> !"CLOSED".equalsIgnoreCase(i.getStatus()) && !"RESOLVED".equalsIgnoreCase(i.getStatus()))
                .limit(5)
                .map(i -> i.getTitle() + " [" + i.getPriority() + ", " + i.getStatus() + "]")
                .toList();
    }
}
