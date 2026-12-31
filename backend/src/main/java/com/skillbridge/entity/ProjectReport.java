package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/**
 * Immutable persisted Daily / Weekly / Monthly AI project monitoring report.
 */
@Entity
@Table(name = "project_reports")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false, updatable = false)
    private Project project;

    @Column(name = "report_period", nullable = false, length = 30, updatable = false)
    private String reportPeriod;

    @Column(name = "report_markdown", nullable = false, columnDefinition = "TEXT", updatable = false)
    private String reportMarkdown;

    @Column(name = "generated_by", nullable = false, length = 60, updatable = false)
    private String generatedBy;

    @Column(name = "generated_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant generatedAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (generatedAt == null) generatedAt = Instant.now();
    }
}
