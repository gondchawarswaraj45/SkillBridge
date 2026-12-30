package com.skillbridge.monitoring;

import com.skillbridge.entity.ProjectExpense;
import com.skillbridge.entity.ProjectTransaction;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class BudgetDtos {
    private BudgetDtos() {}

    public record CreateExpenseRequest(
            @NotBlank @Size(max = 160) String title,
            @NotBlank @Size(max = 80) String category,
            @DecimalMin("0.0") BigDecimal plannedCost,
            @NotNull @DecimalMin("0.0") BigDecimal actualCost,
            LocalDate expenseDate
    ) {}

    public record UpdateBudgetAlertsRequest(
            @NotNull Boolean alert50Enabled,
            @NotNull Boolean alert75Enabled,
            @NotNull Boolean alert90Enabled
    ) {}

    public record CategoryVarianceDto(String category, BigDecimal planned, BigDecimal actual, BigDecimal variance) {}

    public record ExpenseDto(
            Long id, String title, String category, BigDecimal plannedCost,
            BigDecimal actualCost, BigDecimal costVariance, String requestedBy,
            boolean approved, LocalDate expenseDate
    ) {
        public static ExpenseDto from(ProjectExpense e) {
            return new ExpenseDto(
                    e.getId(), e.getTitle(), e.getCategory(), e.getPlannedCost(),
                    e.getActualCost(), e.getPlannedCost().subtract(e.getActualCost()),
                    e.getRequestedBy(), e.isApproved(), e.getExpenseDate()
            );
        }
    }

    public record TransactionDto(
            Long id, Long milestoneId, String txnType, BigDecimal amount,
            String status, String referenceCode, Instant createdAt
    ) {
        public static TransactionDto from(ProjectTransaction t) {
            return new TransactionDto(
                    t.getId(), t.getMilestone() != null ? t.getMilestone().getId() : null,
                    t.getTxnType(), t.getAmount(), t.getStatus(), t.getReferenceCode(), t.getCreatedAt()
            );
        }
    }

    public record BudgetOverviewResponse(
            Long projectId,
            BigDecimal originalContractAmount,
            BigDecimal fundedAmount,
            BigDecimal releasedAmount,
            BigDecimal pendingAmount,
            BigDecimal remainingUnfundedBudget,
            BigDecimal approvedAdditionalAmount,
            BigDecimal revisedContractAmount,
            BigDecimal reportedActualExpenses,
            int utilizationPercent,
            boolean alert50Enabled,
            boolean alert75Enabled,
            boolean alert90Enabled,
            List<String> activeAlerts,
            List<CategoryVarianceDto> categoryBreakdown,
            List<ExpenseDto> expenses,
            List<TransactionDto> transactions
    ) {}
}
