package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "project_baselines")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectBaseline {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false, unique = true)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "contract_id")
    private Contract contract;

    @Column(name = "original_description", nullable = false, columnDefinition = "TEXT", updatable = false)
    private String originalDescription;

    @Column(name = "agreed_scope", nullable = false, columnDefinition = "TEXT", updatable = false)
    private String agreedScope;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "original_features_json", nullable = false, columnDefinition = "json", updatable = false)
    @Builder.Default
    private String originalFeaturesJson = "[]";

    @Column(name = "original_task_count", nullable = false, updatable = false)
    @Builder.Default
    private int originalTaskCount = 0;

    @Column(name = "original_contract_amount", nullable = false, precision = 14, scale = 2, updatable = false)
    private BigDecimal originalContractAmount;

    @Column(name = "revised_contract_amount", nullable = false, precision = 14, scale = 2)
    private BigDecimal revisedContractAmount;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "original_milestones_json", nullable = false, columnDefinition = "json", updatable = false)
    @Builder.Default
    private String originalMilestonesJson = "[]";

    @Column(name = "start_date", nullable = false, updatable = false)
    private LocalDate startDate;

    @Column(name = "original_deadline", nullable = false, updatable = false)
    private LocalDate originalDeadline;

    @Column(name = "revised_deadline", nullable = false)
    private LocalDate revisedDeadline;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "agreed_deliverables_json", nullable = false, columnDefinition = "json", updatable = false)
    @Builder.Default
    private String agreedDeliverablesJson = "[]";

    @Column(name = "quality_requirements", columnDefinition = "TEXT")
    private String qualityRequirements;

    @Column(name = "testing_requirements", columnDefinition = "TEXT")
    private String testingRequirements;

    @Column(name = "payment_terms", columnDefinition = "TEXT")
    private String paymentTerms;

    @Column(name = "contract_terms", columnDefinition = "TEXT")
    private String contractTerms;

    @Column(name = "established_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant establishedAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (establishedAt == null) establishedAt = Instant.now();
    }
}
