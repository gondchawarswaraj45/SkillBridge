package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "project_change_requests")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectChangeRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requested_by_user_id")
    private User requestedByUser;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String reason;

    @Column(name = "original_requirement", columnDefinition = "TEXT")
    private String originalRequirement;

    @Column(name = "proposed_change", columnDefinition = "TEXT")
    private String proposedChange;

    @Column(name = "additional_cost", nullable = false, precision = 14, scale = 2)
    @Builder.Default
    private BigDecimal additionalCost = BigDecimal.ZERO;

    @Column(name = "additional_days", nullable = false)
    @Builder.Default
    private int additionalDays = 0;

    @Column(name = "milestone_impact", columnDefinition = "TEXT")
    private String milestoneImpact;

    @Column(name = "requested_by_role", nullable = false, length = 20)
    private String requestedByRole;

    @Column(name = "requested_by_name", nullable = false, length = 120)
    private String requestedByName;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "PENDING_REVIEW";

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }
}
