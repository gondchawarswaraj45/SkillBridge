package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/**
 * Append-only timestamped approval decision ledger across features, milestones,
 * deliverables, and change requests.
 */
@Entity
@Table(name = "project_approvals")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectApproval {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false, updatable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "approver_user_id", updatable = false)
    private User approverUser;

    @Column(name = "entity_type", nullable = false, length = 40, updatable = false)
    private String entityType;

    @Column(name = "entity_id", nullable = false, updatable = false)
    private Long entityId;

    @Column(name = "approver_name", nullable = false, length = 120, updatable = false)
    private String approverName;

    @Column(name = "approver_role", nullable = false, length = 30, updatable = false)
    private String approverRole;

    @Column(nullable = false, length = 30, updatable = false)
    private String decision;

    @Column(columnDefinition = "TEXT", updatable = false)
    private String notes;

    @Column(name = "approved_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant approvedAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (approvedAt == null) approvedAt = Instant.now();
    }
}
