package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "project_change_approvals")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectChangeApproval {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "change_request_id", nullable = false)
    private ProjectChangeRequest changeRequest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "approver_user_id")
    private User approverUser;

    @Column(name = "approver_role", nullable = false, length = 20)
    private String approverRole;

    @Column(name = "approver_name", nullable = false, length = 120)
    private String approverName;

    @Column(nullable = false)
    private boolean approved;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "decided_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant decidedAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (decidedAt == null) decidedAt = Instant.now();
    }
}
