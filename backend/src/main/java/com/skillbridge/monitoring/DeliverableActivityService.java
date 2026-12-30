package com.skillbridge.monitoring;

import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.monitoring.DeliverableActivityDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class DeliverableActivityService {

    private static final Set<String> DELIVERABLE_CATEGORIES = Set.of(
            "SOURCE_CODE", "DESIGN", "DOCUMENTATION", "REPORT", "BUILD",
            "DEPLOYMENT", "TEST_REPORT", "FINAL_FILES", "IMAGE", "VIDEO", "OTHER"
    );

    private static final Set<String> REVIEW_DECISIONS = Set.of("APPROVED", "REVISION_REQUESTED");

    private final ProjectDeliverableRepository deliverableRepo;
    private final DeliverableVersionRepository versionRepo;
    private final ProjectActivityRepository activityRepo;
    private final ProjectApprovalRepository approvalRepo;
    private final ProjectRepository projectRepo;
    private final UserRepository userRepo;
    private final JdbcTemplate jdbcTemplate;

    @Transactional(readOnly = true)
    public List<DeliverableDto> listDeliverables(Long projectId) {
        return deliverableRepo.findByProjectIdOrderByCreatedAtDescIdDesc(projectId).stream()
                .map(d -> DeliverableDto.from(d, versionRepo.findByDeliverableIdOrderByUploadedAtDescIdDesc(d.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public DeliverableDto getDeliverable(Long projectId, Long deliverableId) {
        ProjectDeliverable d = findDeliverableForProject(projectId, deliverableId);
        return DeliverableDto.from(d, versionRepo.findByDeliverableIdOrderByUploadedAtDescIdDesc(d.getId()));
    }

    @Transactional
    public DeliverableDto createDeliverable(Long projectId, CustomUserPrincipal principal, CreateDeliverableRequest req) {
        String category = normalizeCategory(req.category());
        String versionNum = (req.versionNumber() == null || req.versionNumber().isBlank())
                ? "1.0" : req.versionNumber().trim();

        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User uploader = userRepo.findById(principal.getId()).orElse(null);

        ProjectDeliverable deliverable = deliverableRepo.save(ProjectDeliverable.builder()
                .project(project)
                .moduleName(req.moduleName().trim())
                .category(category)
                .latestVersion(versionNum)
                .build());

        DeliverableVersion firstVersion = versionRepo.save(DeliverableVersion.builder()
                .deliverable(deliverable)
                .uploadedByUser(uploader)
                .versionNumber(versionNum)
                .fileName(req.fileName().trim())
                .fileSize(req.fileSize())
                .objectUrl(req.objectUrl())
                .uploadedBy(principal.getFullName())
                .changeDescription(req.changeDescription() != null ? req.changeDescription().trim() : "Initial submission")
                .approvalStatus("PENDING")
                .build());

        recordActivity(project, uploader, principal.getFullName(), principal.getRole().name(),
                "DELIVERABLE_UPLOADED",
                "Uploaded deliverable \"" + deliverable.getModuleName() + "\" v" + versionNum);

        return DeliverableDto.from(deliverable, List.of(firstVersion));
    }

    @Transactional
    public DeliverableDto uploadVersion(
            Long projectId,
            Long deliverableId,
            CustomUserPrincipal principal,
            UploadVersionRequest req
    ) {
        ProjectDeliverable deliverable = findDeliverableForProject(projectId, deliverableId);
        String versionNum = req.versionNumber().trim();

        if (versionRepo.existsByDeliverableIdAndVersionNumberIgnoreCase(deliverableId, versionNum)) {
            throw new ConflictException(
                    "Version " + versionNum + " already exists for deliverable \"" + deliverable.getModuleName()
                            + "\". Previous versions are immutable and cannot be overwritten.");
        }

        User uploader = userRepo.findById(principal.getId()).orElse(null);
        versionRepo.save(DeliverableVersion.builder()
                .deliverable(deliverable)
                .uploadedByUser(uploader)
                .versionNumber(versionNum)
                .fileName(req.fileName().trim())
                .fileSize(req.fileSize())
                .objectUrl(req.objectUrl())
                .uploadedBy(principal.getFullName())
                .changeDescription(req.changeDescription() != null ? req.changeDescription().trim() : null)
                .approvalStatus("PENDING")
                .build());

        deliverable.setLatestVersion(versionNum);
        deliverableRepo.save(deliverable);

        recordActivity(deliverable.getProject(), uploader, principal.getFullName(), principal.getRole().name(),
                "DELIVERABLE_VERSION_UPLOADED",
                "Added version v" + versionNum + " for deliverable \"" + deliverable.getModuleName() + "\"");

        return DeliverableDto.from(deliverable, versionRepo.findByDeliverableIdOrderByUploadedAtDescIdDesc(deliverableId));
    }

    @Transactional
    public DeliverableDto reviewDeliverable(
            Long projectId,
            Long deliverableId,
            CustomUserPrincipal principal,
            ReviewDeliverableRequest req
    ) {
        String decision = req.decision().trim().toUpperCase();
        if (!REVIEW_DECISIONS.contains(decision)) {
            throw new BadRequestException("Decision must be APPROVED or REVISION_REQUESTED");
        }

        ProjectDeliverable deliverable = findDeliverableForProject(projectId, deliverableId);
        DeliverableVersion target = resolveTargetVersion(deliverableId, req.versionId());

        if ("APPROVED".equalsIgnoreCase(target.getApprovalStatus())) {
            throw new ConflictException(
                    "Deliverable version v" + target.getVersionNumber()
                            + " is already APPROVED and permanently locked in history.");
        }

        target.setApprovalStatus(decision);
        versionRepo.save(target);

        User approver = userRepo.findById(principal.getId()).orElse(null);
        approvalRepo.save(ProjectApproval.builder()
                .project(deliverable.getProject())
                .approverUser(approver)
                .entityType("DELIVERABLE_VERSION")
                .entityId(target.getId())
                .approverName(principal.getFullName())
                .approverRole(principal.getRole().name())
                .decision(decision)
                .notes(req.notes())
                .build());

        String activityKind = "APPROVED".equals(decision) ? "DELIVERABLE_APPROVED" : "DELIVERABLE_REVISION_REQUESTED";
        String summary = ("APPROVED".equals(decision) ? "Approved" : "Requested revision for")
                + " deliverable \"" + deliverable.getModuleName() + "\" v" + target.getVersionNumber();
        recordActivity(deliverable.getProject(), approver, principal.getFullName(), principal.getRole().name(),
                activityKind, summary);

        notifyFreelancer(projectId, "DELIVERABLE",
                "APPROVED".equals(decision) ? "Deliverable Approved" : "Deliverable Revision Requested",
                summary + (req.notes() != null && !req.notes().isBlank() ? ": " + req.notes().trim() : ""));

        return DeliverableDto.from(deliverable, versionRepo.findByDeliverableIdOrderByUploadedAtDescIdDesc(deliverableId));
    }

    @Transactional(readOnly = true)
    public VersionCompareResponse compareVersions(
            Long projectId,
            Long deliverableId,
            Long baseVersionId,
            Long targetVersionId
    ) {
        ProjectDeliverable deliverable = findDeliverableForProject(projectId, deliverableId);
        DeliverableVersion base = findVersionForDeliverable(deliverableId, baseVersionId);
        DeliverableVersion target = findVersionForDeliverable(deliverableId, targetVersionId);

        boolean fileNameChanged = !Objects.equals(base.getFileName(), target.getFileName());
        boolean fileSizeChanged = !Objects.equals(base.getFileSize(), target.getFileSize());
        boolean objectUrlChanged = !Objects.equals(base.getObjectUrl(), target.getObjectUrl());
        String summary = "Compared v" + base.getVersionNumber() + " -> v" + target.getVersionNumber()
                + ": fileName=" + (fileNameChanged ? "changed" : "same")
                + ", fileSize=" + (fileSizeChanged ? "changed" : "same")
                + ", objectUrl=" + (objectUrlChanged ? "changed" : "same");

        return new VersionCompareResponse(
                deliverableId,
                deliverable.getModuleName(),
                DeliverableVersionDto.from(base),
                DeliverableVersionDto.from(target),
                fileNameChanged,
                fileSizeChanged,
                objectUrlChanged,
                summary
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<ActivityDto> getActivities(Long projectId, String kind, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        PageRequest pageable = PageRequest.of(safePage, safeSize);

        Page<ProjectActivity> results = (kind != null && !kind.isBlank())
                ? activityRepo.findByProjectIdAndActivityKindIgnoreCaseOrderByCreatedAtDescIdDesc(
                        projectId, kind.trim(), pageable)
                : activityRepo.findByProjectIdOrderByCreatedAtDescIdDesc(projectId, pageable);
        return PageResponse.from(results, ActivityDto::from);
    }

    @Transactional
    public ActivityDto logManualActivity(Long projectId, CustomUserPrincipal principal, CreateActivityRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User actor = userRepo.findById(principal.getId()).orElse(null);
        String kind = req.activityKind().trim().toUpperCase();
        ProjectActivity saved = recordActivity(
                project, actor, principal.getFullName(), principal.getRole().name(), kind, req.summary().trim());
        return ActivityDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ApprovalLedgerDto> getApprovals(Long projectId, String entityType, Long entityId) {
        List<ProjectApproval> rows;
        if (entityType != null && !entityType.isBlank() && entityId != null) {
            rows = approvalRepo.findByProjectIdAndEntityTypeIgnoreCaseAndEntityIdOrderByApprovedAtDescIdDesc(
                    projectId, entityType.trim(), entityId);
        } else if (entityType != null && !entityType.isBlank()) {
            rows = approvalRepo.findByProjectIdAndEntityTypeIgnoreCaseOrderByApprovedAtDescIdDesc(
                    projectId, entityType.trim());
        } else {
            rows = approvalRepo.findByProjectIdOrderByApprovedAtDescIdDesc(projectId);
        }
        return rows.stream().map(ApprovalLedgerDto::from).toList();
    }

    private ProjectDeliverable findDeliverableForProject(Long projectId, Long deliverableId) {
        ProjectDeliverable d = deliverableRepo.findById(deliverableId)
                .orElseThrow(() -> new ResourceNotFoundException("Deliverable not found: " + deliverableId));
        if (!d.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Deliverable does not belong to project " + projectId);
        }
        return d;
    }

    private DeliverableVersion resolveTargetVersion(Long deliverableId, Long versionId) {
        if (versionId != null) {
            return findVersionForDeliverable(deliverableId, versionId);
        }
        return versionRepo.findFirstByDeliverableIdOrderByUploadedAtDescIdDesc(deliverableId)
                .orElseThrow(() -> new ResourceNotFoundException("No versions found for deliverable: " + deliverableId));
    }

    private DeliverableVersion findVersionForDeliverable(Long deliverableId, Long versionId) {
        DeliverableVersion v = versionRepo.findById(versionId)
                .orElseThrow(() -> new ResourceNotFoundException("Deliverable version not found: " + versionId));
        if (!v.getDeliverable().getId().equals(deliverableId)) {
            throw new BadRequestException("Version does not belong to deliverable " + deliverableId);
        }
        return v;
    }

    private String normalizeCategory(String raw) {
        String cat = raw.trim().toUpperCase();
        if (!DELIVERABLE_CATEGORIES.contains(cat)) {
            throw new BadRequestException("Unsupported deliverable category: " + cat);
        }
        return cat;
    }

    private ProjectActivity recordActivity(
            Project project,
            User actor,
            String actorName,
            String actorRole,
            String kind,
            String summary
    ) {
        return activityRepo.save(ProjectActivity.builder()
                .project(project)
                .actorUser(actor)
                .activityKind(kind)
                .actorName(actorName)
                .actorRole(actorRole)
                .summary(summary)
                .build());
    }

    private void notifyFreelancer(Long projectId, String category, String title, String message) {
        List<Long> ids = jdbcTemplate.queryForList(
                "SELECT freelancer_id FROM projects WHERE id = ? AND freelancer_id IS NOT NULL",
                Long.class, projectId);
        Long recipientId = ids.isEmpty() ? null : ids.get(0);
        jdbcTemplate.update(
                "INSERT INTO project_notifications (project_id, recipient_user_id, recipient_role, category, title, message, is_read) "
                        + "VALUES (?, ?, 'FREELANCER', ?, ?, ?, FALSE)",
                projectId, recipientId, category, title, message);
    }
}
