package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.BudgetDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/monitoring/budget")
@RequiredArgsConstructor
@Tag(name = "Cost & Budget Monitoring", description = "Budget overview, planned vs actual variance, expenses & 50/75/90 alerts")
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "Get budget overview, variance breakdown, active alerts, expenses & transactions")
    public ResponseEntity<ApiResponse<BudgetOverviewResponse>> getOverview(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(budgetService.getOverview(projectId)));
    }

    @PostMapping("/expenses")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<ExpenseDto>> addExpense(
            @PathVariable Long projectId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody CreateExpenseRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(budgetService.addExpense(projectId, principal, req), "Expense recorded (pending Client approval)"));
    }

    @PostMapping("/expenses/{expenseId}/approve")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    public ResponseEntity<ApiResponse<ExpenseDto>> approveExpense(
            @PathVariable Long projectId,
            @PathVariable Long expenseId
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                budgetService.approveExpense(projectId, expenseId), "Expense approved and added to revised budget"));
    }

    @PutMapping("/alerts")
    @PreAuthorize("@projectAccess.canManageAsClient(#projectId, authentication)")
    public ResponseEntity<ApiResponse<BudgetOverviewResponse>> updateAlerts(
            @PathVariable Long projectId,
            @Valid @RequestBody UpdateBudgetAlertsRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                budgetService.updateAlerts(projectId, req), "Budget alert thresholds updated"));
    }
}
