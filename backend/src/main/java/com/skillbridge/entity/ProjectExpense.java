package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "project_expenses")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectExpense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(nullable = false, length = 80)
    private String category;

    @Column(name = "planned_cost", nullable = false, precision = 14, scale = 2)
    @Builder.Default
    private BigDecimal plannedCost = BigDecimal.ZERO;

    @Column(name = "actual_cost", nullable = false, precision = 14, scale = 2)
    @Builder.Default
    private BigDecimal actualCost = BigDecimal.ZERO;

    @Column(name = "requested_by", length = 120)
    private String requestedBy;

    @Column(nullable = false)
    @Builder.Default
    private boolean approved = false;

    @Column(name = "expense_date", nullable = false)
    private LocalDate expenseDate;
}
