package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

/**
 * Immutable deliverable version record. Uploaded file metadata cannot be overwritten;
 * only approvalStatus may advance from PENDING/REVISION_REQUESTED until APPROVED locks it.
 */
@Entity
@Table(name = "deliverable_versions")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeliverableVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "deliverable_id", nullable = false, updatable = false)
    private ProjectDeliverable deliverable;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "uploaded_by_user_id", updatable = false)
    private User uploadedByUser;

    @Column(name = "version_number", nullable = false, length = 30, updatable = false)
    private String versionNumber;

    @Column(name = "file_name", nullable = false, length = 255, updatable = false)
    private String fileName;

    @Column(name = "file_size", length = 40, updatable = false)
    private String fileSize;

    @Column(name = "object_url", length = 512, updatable = false)
    private String objectUrl;

    @Column(name = "uploaded_by", nullable = false, length = 120, updatable = false)
    private String uploadedBy;

    @Column(name = "change_description", columnDefinition = "TEXT", updatable = false)
    private String changeDescription;

    @Column(name = "approval_status", nullable = false, length = 30)
    @Builder.Default
    private String approvalStatus = "PENDING";

    @Column(name = "uploaded_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant uploadedAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (uploadedAt == null) uploadedAt = Instant.now();
        if (approvalStatus == null) approvalStatus = "PENDING";
    }
}
