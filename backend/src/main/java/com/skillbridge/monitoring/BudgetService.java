package com.skillbridge.monitoring;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.monitoring.BudgetDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BudgetService {

    private final ProjectBudgetRepository budgetRepo;
    private final ProjectExpenseRepository expenseRepo;
    private final ProjectTransactionRepository txnRepo;
    private final ProjectRepository projectRepo;
    private final JdbcTemplate jdbcTemplate;

    @Transactional(readOnly = true)
    public BudgetOverviewResponse getOverview(Long projectId) {
        ProjectBudget b = budgetRepo.findByProjectId(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget ledger not initialized for project: " + projectId));
        List<ProjectExpense> expenses = expenseRepo.findByProjectIdOrderByExpenseDateDesc(projectId);
        List<ProjectTransaction> txns = txnRepo.findByProjectIdOrderByCreatedAtDesc(projectId);

        BigDecimal remainingUnfunded = b.getRevisedContractAmount().subtract(b.getFundedAmount()).max(BigDecimal.ZERO);
        BigDecimal totalActualExp = expenses.stream().map(ProjectExpense::getActualCost).reduce(BigDecimal.ZERO, BigDecimal::add);

        int utilization = 0;
        if (b.getRevisedContractAmount().compareTo(BigDecimal.ZERO) > 0) {
            utilization = b.getFundedAmount().max(b.getReleasedAmount())
                    .multiply(BigDecimal.valueOf(100))
                    .divide(b.getRevisedContractAmount(), 0, RoundingMode.HALF_UP)
                    .intValue();
        }

        // Category planned vs actual variance = planned - actual
        Map<String, BigDecimal[]> catMap = new LinkedHashMap<>();
        for (ProjectExpense e : expenses) {
            catMap.computeIfAbsent(e.getCategory(), k -> new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            catMap.get(e.getCategory())[0] = catMap.get(e.getCategory())[0].add(e.getPlannedCost());
            catMap.get(e.getCategory())[1] = catMap.get(e.getCategory())[1].add(e.getActualCost());
        }
        List<CategoryVarianceDto> breakdown = catMap.entrySet().stream()
                .map(entry -> new CategoryVarianceDto(
                        entry.getKey(),
                        entry.getValue()[0],
                        entry.getValue()[1],
                        entry.getValue()[0].subtract(entry.getValue()[1])
                ))
                .toList();

        List<String> alerts = computeActiveAlerts(b, utilization, totalActualExp);
        return new BudgetOverviewResponse(
                projectId, b.getOriginalContractAmount(), b.getFundedAmount(), b.getReleasedAmount(),
                b.getPendingAmount(), remainingUnfunded, b.getApprovedAdditionalAmount(),
                b.getRevisedContractAmount(), totalActualExp, utilization,
                b.isAlert50Enabled(), b.isAlert75Enabled(), b.isAlert90Enabled(),
                alerts, breakdown,
                expenses.stream().map(ExpenseDto::from).toList(),
                txns.stream().map(TransactionDto::from).toList()
        );
    }

    @Transactional
    public ExpenseDto addExpense(Long projectId, CustomUserPrincipal principal, CreateExpenseRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        ProjectExpense saved = expenseRepo.save(ProjectExpense.builder()
                .project(project)
                .title(req.title().trim())
                .category(req.category().trim())
                .plannedCost(req.plannedCost() != null ? req.plannedCost() : req.actualCost())
                .actualCost(req.actualCost())
                .requestedBy(principal.getFullName())
                .approved(false)
                .expenseDate(req.expenseDate() != null ? req.expenseDate() : LocalDate.now())
                .build());
        return ExpenseDto.from(saved);
    }

    @Transactional
    public ExpenseDto approveExpense(Long projectId, Long expenseId) {
        ProjectExpense e = expenseRepo.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found: " + expenseId));
        if (!e.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Expense does not belong to project " + projectId);
        }
        if (e.isApproved()) {
            throw new ConflictException("Expense has already been approved");
        }
        e.setApproved(true);
        expenseRepo.save(e);

        ProjectBudget b = budgetRepo.findByProjectId(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget missing for project " + projectId));
        b.setApprovedAdditionalAmount(b.getApprovedAdditionalAmount().add(e.getActualCost()));
        b.setRevisedContractAmount(b.getRevisedContractAmount().add(e.getActualCost()));
        budgetRepo.save(b);

        emitThresholdNotifications(projectId, b);
        return ExpenseDto.from(e);
    }

    @Transactional
    public BudgetOverviewResponse updateAlerts(Long projectId, UpdateBudgetAlertsRequest req) {
        ProjectBudget b = budgetRepo.findByProjectId(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Budget missing for project " + projectId));
        b.setAlert50Enabled(req.alert50Enabled());
        b.setAlert75Enabled(req.alert75Enabled());
        b.setAlert90Enabled(req.alert90Enabled());
        budgetRepo.save(b);
        return getOverview(projectId);
    }

    private List<String> computeActiveAlerts(ProjectBudget b, int utilization, BigDecimal totalExpenses) {
        List<String> alerts = new ArrayList<>();
        if (b.isAlert90Enabled() && utilization >= 90) alerts.add("CRITICAL: 90%+ of revised budget utilized (" + utilization + "%)");
        else if (b.isAlert75Enabled() && utilization >= 75) alerts.add("WARNING: 75%+ of revised budget utilized (" + utilization + "%)");
        else if (b.isAlert50Enabled() && utilization >= 50) alerts.add("NOTICE: 50%+ of revised budget utilized (" + utilization + "%)");

        if (totalExpenses.compareTo(b.getRevisedContractAmount()) > 0) {
            alerts.add("OVERRUN: Reported expenses exceed revised contract budget");
        }
        return alerts;
    }

    private void emitThresholdNotifications(Long projectId, ProjectBudget b) {
        if (b.getRevisedContractAmount().compareTo(BigDecimal.ZERO) <= 0) return;
        int util = b.getFundedAmount().max(b.getReleasedAmount())
                .multiply(BigDecimal.valueOf(100))
                .divide(b.getRevisedContractAmount(), 0, RoundingMode.HALF_UP)
                .intValue();
        if (b.isAlert75Enabled() && util >= 75) {
            jdbcTemplate.update(
                    "INSERT INTO project_notifications (project_id, recipient_role, category, title, message) " +
                            "VALUES (?, 'CLIENT', 'BUDGET', 'Budget Threshold Alert', ?)",
                    projectId, "Project budget utilization reached " + util + "%."
            );
        }
    }
}
