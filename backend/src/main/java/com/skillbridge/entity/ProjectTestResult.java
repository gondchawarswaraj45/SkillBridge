package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "project_test_results")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectTestResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "test_case_id", nullable = false)
    private ProjectTestCase testCase;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tester_user_id")
    private User testerUser;

    @Column(name = "actual_result", columnDefinition = "TEXT")
    private String actualResult;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(name = "tester_name", nullable = false, length = 120)
    private String testerName;

    @Column(name = "executed_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant executedAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (executedAt == null) executedAt = Instant.now();
    }
}
