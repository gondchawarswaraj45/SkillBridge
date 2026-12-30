package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Immutable point-in-time health & Earned Value Management snapshot for a project.
 */
@Entity
@Table(name = "project_health_snapshots")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectHealthSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false, updatable = false)
    private Project project;

    @Column(name = "health_status", nullable = false, length = 20, updatable = false)
    private String healthStatus;

    @Column(name = "health_score", nullable = false, updatable = false)
    private int healthScore;

    @Column(name = "overall_progress", nullable = false, updatable = false)
    private int overallProgress;

    @Column(name = "time_elapsed_percent", nullable = false, updatable = false)
    private int timeElapsedPercent;

    @Column(name = "budget_utilized_percent", nullable = false, updatable = false)
    private int budgetUtilizedPercent;

    @Column(nullable = false, precision = 6, scale = 2, updatable = false)
    private BigDecimal spi;

    @Column(nullable = false, precision = 6, scale = 2, updatable = false)
    private BigDecimal cpi;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "reasons_json", nullable = false, columnDefinition = "json", updatable = false)
    @Builder.Default
    private String reasonsJson = "[]";

    @Column(name = "captured_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant capturedAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (capturedAt == null) capturedAt = Instant.now();
    }
}
