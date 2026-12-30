package com.skillbridge.monitoring;

import com.skillbridge.entity.Project;
import com.skillbridge.entity.ProjectFeature;
import com.skillbridge.entity.User;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.monitoring.FeatureDtos.*;
import com.skillbridge.repository.ProjectFeatureRepository;
import com.skillbridge.repository.ProjectRepository;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FeatureService {

    private final ProjectFeatureRepository featureRepo;
    private final ProjectRepository projectRepo;
    private final UserRepository userRepo;
    private final JdbcTemplate jdbcTemplate;

    @Transactional(readOnly = true)
    public List<FeatureResponse> list(Long projectId) {
        return featureRepo.findByProjectIdOrderByCreatedAtAsc(projectId).stream()
                .map(FeatureResponse::from)
                .toList();
    }

    @Transactional
    public FeatureResponse create(Long projectId, CreateFeatureRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User assignee = req.assignedFreelancerId() != null
                ? userRepo.findById(req.assignedFreelancerId()).orElse(null)
                : project.getFreelancer();

        ProjectFeature feature = featureRepo.save(ProjectFeature.builder()
                .project(project)
                .assignedFreelancer(assignee)
                .title(req.title().trim())
                .description(req.description())
                .category(req.category().trim())
                .priority(req.priority() != null ? req.priority().trim().toUpperCase() : "MEDIUM")
                .startDate(req.startDate())
                .deadline(req.deadline())
                .expectedCompletion(req.deadline())
                .progressPercent(0)
                .status("NOT_STARTED")
                .testingStatus("PENDING")
                .approvedByClient(false)
                .build());
        return FeatureResponse.from(feature);
    }

    @Transactional
    public FeatureResponse update(Long projectId, Long featureId, UpdateFeatureRequest req) {
        ProjectFeature f = getScoped(projectId, featureId);
        if (req.title() != null && !req.title().isBlank()) f.setTitle(req.title().trim());
        if (req.description() != null) f.setDescription(req.description());
        if (req.priority() != null) f.setPriority(req.priority().trim().toUpperCase());
        if (req.deadline() != null) f.setDeadline(req.deadline());
        if (req.testingStatus() != null) f.setTestingStatus(req.testingStatus().trim().toUpperCase());
        if (req.progressPercent() != null) {
            f.setProgressPercent(req.progressPercent());
            if (req.progressPercent() > 0 && "NOT_STARTED".equals(f.getStatus())) {
                f.setStatus("IN_PROGRESS");
            }
        }
        if (req.status() != null && !"APPROVED".equalsIgnoreCase(req.status())) {
            f.setStatus(req.status().trim().toUpperCase());
        }
        return FeatureResponse.from(featureRepo.save(f));
    }

    @Transactional
    public FeatureResponse submitForReview(Long projectId, Long featureId, CustomUserPrincipal principal) {
        ProjectFeature f = getScoped(projectId, featureId);
        boolean wasRevision = "REVISION_REQUESTED".equals(f.getStatus());
        f.setStatus(wasRevision ? "RESUBMITTED" : "UNDER_REVIEW");
        f.setProgressPercent(100);
        featureRepo.save(f);
        logActivity(projectId, principal, "FEATURE_SUBMITTED", "Submitted feature '" + f.getTitle() + "' (" + f.getStatus() + ")");
        return FeatureResponse.from(f);
    }

    @Transactional
    public FeatureResponse requestRevision(Long projectId, Long featureId, CustomUserPrincipal principal, RevisionRequest req) {
        ProjectFeature f = getScoped(projectId, featureId);
        f.setStatus("REVISION_REQUESTED");
        f.setApprovedByClient(false);
        f.setRevisionNotes(req.notes().trim());
        featureRepo.save(f);
        logApproval(projectId, featureId, principal, "REVISION_REQUESTED", req.notes().trim());
        logActivity(projectId, principal, "FEATURE_REVISION", "Requested revision on feature '" + f.getTitle() + "'");
        return FeatureResponse.from(f);
    }

    @Transactional
    public FeatureResponse approve(Long projectId, Long featureId, CustomUserPrincipal principal) {
        ProjectFeature f = getScoped(projectId, featureId);
        f.setStatus("APPROVED");
        f.setApprovedByClient(true);
        f.setProgressPercent(100);
        f.setActualCompletion(LocalDate.now());
        featureRepo.save(f);
        logApproval(projectId, featureId, principal, "APPROVED", "Feature accepted by Client");
        logActivity(projectId, principal, "FEATURE_APPROVED", "Approved feature '" + f.getTitle() + "'");
        return FeatureResponse.from(f);
    }

    private ProjectFeature getScoped(Long projectId, Long featureId) {
        ProjectFeature f = featureRepo.findById(featureId)
                .orElseThrow(() -> new ResourceNotFoundException("Feature not found: " + featureId));
        if (!f.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Feature does not belong to project " + projectId);
        }
        return f;
    }

    private void logApproval(Long projectId, Long featureId, CustomUserPrincipal p, String decision, String notes) {
        jdbcTemplate.update(
                "INSERT INTO project_approvals (project_id, approver_user_id, entity_type, entity_id, approver_name, approver_role, decision, notes) " +
                        "VALUES (?, ?, 'FEATURE', ?, ?, ?, ?, ?)",
                projectId, p.getId(), featureId, p.getFullName(), p.getRole().name(), decision, notes
        );
    }

    private void logActivity(Long projectId, CustomUserPrincipal p, String kind, String summary) {
        jdbcTemplate.update(
                "INSERT INTO project_activities (project_id, actor_user_id, activity_kind, actor_name, actor_role, summary) " +
                        "VALUES (?, ?, ?, ?, ?, ?)",
                projectId, p.getId(), kind, p.getFullName(), p.getRole().name(), summary
        );
    }
}
