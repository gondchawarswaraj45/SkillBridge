package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "project_budgets")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectBudget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false, unique = true)
    private Project project;

    @Column(name = "original_contract_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal originalContractAmount;

    @Column(name = "funded_amount", nullable = false, precision = 14, scale = 2)
    @Builder.Default
    private BigDecimal fundedAmount = BigDecimal.ZERO;

    @Column(name = "released_amount", nullable = false, precision = 14, scale = 2)
    @Builder.Default
    private BigDecimal releasedAmount = BigDecimal.ZERO;

    @Column(name = "pending_amount", nullable = false, precision = 14, scale = 2)
    @Builder.Default
    private BigDecimal pendingAmount = BigDecimal.ZERO;

    @Column(name = "approved_additional_amount", nullable = false, precision = 14, scale = 2)
    @Builder.Default
    private BigDecimal approvedAdditionalAmount = BigDecimal.ZERO;

    @Column(name = "revised_contract_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal revisedContractAmount;

    @Column(name = "alert_50_enabled", nullable = false)
    @Builder.Default
    private boolean alert50Enabled = true;

    @Column(name = "alert_75_enabled", nullable = false)
    @Builder.Default
    private boolean alert75Enabled = true;

    @Column(name = "alert_90_enabled", nullable = false)
    @Builder.Default
    private boolean alert90Enabled = true;

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private Instant updatedAt = Instant.now();

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }
}
