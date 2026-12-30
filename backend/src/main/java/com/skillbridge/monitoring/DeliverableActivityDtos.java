package com.skillbridge.monitoring;

import com.skillbridge.entity.DeliverableVersion;
import com.skillbridge.entity.ProjectActivity;
import com.skillbridge.entity.ProjectApproval;
import com.skillbridge.entity.ProjectDeliverable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class DeliverableActivityDtos {

    private DeliverableActivityDtos() {}

    public record CreateDeliverableRequest(
            @NotBlank @Size(max = 160) String moduleName,
            @NotBlank @Size(max = 40) String category,
            @Size(max = 30) String versionNumber,
            @NotBlank @Size(max = 255) String fileName,
            @Size(max = 40) String fileSize,
            @Size(max = 512) String objectUrl,
            String changeDescription
    ) {}

    public record UploadVersionRequest(
            @NotBlank @Size(max = 30) String versionNumber,
            @NotBlank @Size(max = 255) String fileName,
            @Size(max = 40) String fileSize,
            @Size(max = 512) String objectUrl,
            String changeDescription
    ) {}

    public record ReviewDeliverableRequest(
            @NotBlank String decision,
            String notes,
            Long versionId
    ) {}

    public record ApproveDeliverableRequest(
            String notes,
            Long versionId
    ) {}

    public record CreateActivityRequest(
            @NotBlank @Size(max = 40) String activityKind,
            @NotBlank String summary
    ) {}

    public record DeliverableVersionDto(
            Long id,
            Long deliverableId,
            String versionNumber,
            String fileName,
            String fileSize,
            String objectUrl,
            String uploadedBy,
            String changeDescription,
            String approvalStatus,
            boolean immutableLocked,
            Instant uploadedAt
    ) {
        public static DeliverableVersionDto from(DeliverableVersion v) {
            return new DeliverableVersionDto(
                    v.getId(),
                    v.getDeliverable().getId(),
                    v.getVersionNumber(),
                    v.getFileName(),
                    v.getFileSize(),
                    v.getObjectUrl(),
                    v.getUploadedBy(),
                    v.getChangeDescription(),
                    v.getApprovalStatus(),
                    "APPROVED".equalsIgnoreCase(v.getApprovalStatus()),
                    v.getUploadedAt()
            );
        }
    }

    public record DeliverableDto(
            Long id,
            Long projectId,
            String moduleName,
            String category,
            String latestVersion,
            String latestApprovalStatus,
            int versionCount,
            Instant createdAt,
            List<DeliverableVersionDto> versions
    ) {
        public static DeliverableDto from(ProjectDeliverable d, List<DeliverableVersion> versions) {
            List<DeliverableVersionDto> versionDtos = versions.stream()
                    .map(DeliverableVersionDto::from)
                    .toList();
            String latestStatus = versionDtos.isEmpty() ? "PENDING" : versionDtos.get(0).approvalStatus();
            return new DeliverableDto(
                    d.getId(),
                    d.getProject().getId(),
                    d.getModuleName(),
                    d.getCategory(),
                    d.getLatestVersion(),
                    latestStatus,
                    versionDtos.size(),
                    d.getCreatedAt(),
                    versionDtos
            );
        }
    }

    public record VersionCompareResponse(
            Long deliverableId,
            String moduleName,
            DeliverableVersionDto baseVersion,
            DeliverableVersionDto targetVersion,
            boolean fileNameChanged,
            boolean fileSizeChanged,
            boolean objectUrlChanged,
            String changeSummary
    ) {}

    public record ActivityDto(
            Long id,
            Long projectId,
            String activityKind,
            String actorName,
            String actorRole,
            String summary,
            Instant createdAt
    ) {
        public static ActivityDto from(ProjectActivity a) {
            return new ActivityDto(
                    a.getId(),
                    a.getProject().getId(),
                    a.getActivityKind(),
                    a.getActorName(),
                    a.getActorRole(),
                    a.getSummary(),
                    a.getCreatedAt()
            );
        }
    }

    public record ApprovalLedgerDto(
            Long id,
            Long projectId,
            String entityType,
            Long entityId,
            String approverName,
            String approverRole,
            String decision,
            String notes,
            Instant approvedAt
    ) {
        public static ApprovalLedgerDto from(ProjectApproval a) {
            return new ApprovalLedgerDto(
                    a.getId(),
                    a.getProject().getId(),
                    a.getEntityType(),
                    a.getEntityId(),
                    a.getApproverName(),
                    a.getApproverRole(),
                    a.getDecision(),
                    a.getNotes(),
                    a.getApprovedAt()
            );
        }
    }
}
