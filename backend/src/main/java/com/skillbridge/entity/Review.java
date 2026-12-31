package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "reviews", uniqueConstraints = @UniqueConstraint(columnNames = {"project_id", "reviewer_id", "reviewed_user_id"}))
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reviewer_id", nullable = false)
    private User reviewer;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reviewed_user_id", nullable = false)
    private User reviewedUser;

    @Column(nullable = false)
    private int rating;

    @Column(name = "communication_score")
    @Builder.Default
    private Integer communicationScore = 5;

    @Column(name = "quality_score")
    @Builder.Default
    private Integer qualityScore = 5;

    @Column(name = "timeliness_score")
    @Builder.Default
    private Integer timelinessScore = 5;

    @Column(columnDefinition = "TEXT")
    private String comment;

    @Column(name = "moderated_status", nullable = false, length = 20)
    @Builder.Default
    private String moderatedStatus = "PUBLISHED";

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
        if (moderatedStatus == null) moderatedStatus = "PUBLISHED";
    }
}
