package com.skillbridge.marketplace;

import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.governance.AuditLogService;
import com.skillbridge.marketplace.ProjectDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.user.UserProfileDtos.SkillDto;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepo;
    private final ProjectSkillRepository projectSkillRepo;
    private final UserRepository userRepo;
    private final ClientProfileRepository clientProfileRepo;
    private final CategoryRepository categoryRepo;
    private final SkillRepository skillRepo;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public PageResponse<ProjectResponse> search(
            String q,
            Long categoryId,
            ProjectStatus status,
            ContractModel contractModel,
            ExperienceLevel experienceLevel,
            BigDecimal minBudget,
            BigDecimal maxBudget,
            String sortBy,
            int page,
            int size
    ) {
        Specification<Project> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String pat = "%" + q.trim().toLowerCase() + "%";
                ps.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pat),
                        cb.like(cb.lower(root.get("description")), pat)
                ));
            }
            if (categoryId != null) {
                ps.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (status != null) {
                ps.add(cb.equal(root.get("status"), status));
            }
            if (contractModel != null) {
                ps.add(cb.equal(root.get("contractModel"), contractModel));
            }
            if (experienceLevel != null) {
                ps.add(cb.equal(root.get("experienceLevel"), experienceLevel));
            }
            if (minBudget != null) {
                ps.add(cb.greaterThanOrEqualTo(root.get("budgetMax"), minBudget));
            }
            if (maxBudget != null) {
                ps.add(cb.lessThanOrEqualTo(root.get("budgetMin"), maxBudget));
            }
            return cb.and(ps.toArray(new Predicate[0]));
        };

        Sort sort = "budget_desc".equalsIgnoreCase(sortBy)
                ? Sort.by(Sort.Direction.DESC, "budgetMax")
                : "budget_asc".equalsIgnoreCase(sortBy)
                ? Sort.by(Sort.Direction.ASC, "budgetMin")
                : Sort.by(Sort.Direction.DESC, "createdAt");

        var pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)), sort);
        return PageResponse.from(projectRepo.findAll(spec, pageable), this::toResponse);
    }

    @Transactional(readOnly = true)
    public ProjectResponse getById(Long id) {
        Project p = projectRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + id));
        return toResponse(p);
    }

    @Transactional(readOnly = true)
    public PageResponse<ProjectResponse> myProjects(Long userId, UserRole role, int page, int size) {
        var pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)));
        var data = role == UserRole.CLIENT
                ? projectRepo.findByClientIdOrderByCreatedAtDesc(userId, pageable)
                : role == UserRole.FREELANCER
                ? projectRepo.findByFreelancerIdOrderByCreatedAtDesc(userId, pageable)
                : projectRepo.findAll(pageable);
        return PageResponse.from(data, this::toResponse);
    }

    @Transactional
    public ProjectResponse create(Long clientId, ProjectWriteRequest req) {
        User client = userRepo.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));
        BigDecimal min = req.budgetMin() != null ? req.budgetMin() : BigDecimal.ZERO;
        BigDecimal max = req.budgetMax() != null ? req.budgetMax() : min;
        if (max.compareTo(min) < 0) {
            throw new BadRequestException("budgetMax must be greater than or equal to budgetMin");
        }
        Category category = req.categoryId() != null
                ? categoryRepo.findById(req.categoryId()).orElse(null)
                : null;

        boolean publish = req.publishImmediately() == null || req.publishImmediately();
        Project project = projectRepo.save(Project.builder()
                .client(client)
                .category(category)
                .title(req.title().trim())
                .description(req.description().trim())
                .budgetMin(min)
                .budgetMax(max)
                .contractModel(req.contractModel() != null ? req.contractModel() : ContractModel.FIXED_PRICE)
                .currency(req.currency() != null && !req.currency().isBlank() ? req.currency().trim().toUpperCase() : "INR")
                .durationLabel(req.durationLabel())
                .experienceLevel(req.experienceLevel() != null ? req.experienceLevel() : ExperienceLevel.INTERMEDIATE)
                .status(publish ? ProjectStatus.OPEN : ProjectStatus.DRAFT)
                .expectedEndDate(req.expectedEndDate())
                .build());

        syncSkills(project, req.skillIds());
        clientProfileRepo.findByUserId(clientId).ifPresent(cp -> {
            cp.setProjectsPostedCount(cp.getProjectsPostedCount() + 1);
            clientProfileRepo.save(cp);
        });
        auditLogService.record(client, "PROJECT_CREATED", "Project:" + project.getId(), project.getTitle());
        return toResponse(project);
    }

    @Transactional
    public ProjectResponse update(Long clientId, Long projectId, ProjectWriteRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        if (!project.getClient().getId().equals(clientId)) {
            throw new ForbiddenException("Only the owning Client can edit this project");
        }
        if (project.getStatus() == ProjectStatus.COMPLETED || project.getStatus() == ProjectStatus.CANCELLED) {
            throw new BadRequestException("Cannot edit a closed or cancelled project");
        }

        BigDecimal min = req.budgetMin() != null ? req.budgetMin() : project.getBudgetMin();
        BigDecimal max = req.budgetMax() != null ? req.budgetMax() : project.getBudgetMax();
        if (max.compareTo(min) < 0) {
            throw new BadRequestException("budgetMax must be greater than or equal to budgetMin");
        }

        project.setTitle(req.title().trim());
        project.setDescription(req.description().trim());
        project.setBudgetMin(min);
        project.setBudgetMax(max);
        if (req.categoryId() != null) {
            project.setCategory(categoryRepo.findById(req.categoryId()).orElse(null));
        }
        if (req.contractModel() != null) project.setContractModel(req.contractModel());
        if (req.currency() != null && !req.currency().isBlank()) project.setCurrency(req.currency().trim().toUpperCase());
        if (req.durationLabel() != null) project.setDurationLabel(req.durationLabel());
        if (req.experienceLevel() != null) project.setExperienceLevel(req.experienceLevel());
        if (req.expectedEndDate() != null) project.setExpectedEndDate(req.expectedEndDate());
        projectRepo.save(project);

        if (req.skillIds() != null) {
            syncSkills(project, req.skillIds());
        }
        return toResponse(project);
    }

    @Transactional
    public void cancel(Long clientId, Long projectId) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        if (!project.getClient().getId().equals(clientId)) {
            throw new ForbiddenException("Only the owning Client can cancel this project");
        }
        project.setStatus(ProjectStatus.CANCELLED);
        projectRepo.save(project);
        auditLogService.record(project.getClient(), "PROJECT_CANCELLED", "Project:" + projectId, project.getTitle());
    }

    private void syncSkills(Project project, List<Long> skillIds) {
        if (skillIds == null) return;
        projectSkillRepo.deleteByProjectId(project.getId());
        for (Long skillId : skillIds.stream().distinct().toList()) {
            skillRepo.findById(skillId).ifPresent(skill ->
                    projectSkillRepo.save(ProjectSkill.builder().project(project).skill(skill).build()));
        }
    }

    public ProjectResponse toResponse(Project p) {
        List<SkillDto> skills = projectSkillRepo.findByProjectId(p.getId()).stream()
                .map(ps -> SkillDto.from(ps.getSkill()))
                .toList();
        return new ProjectResponse(
                p.getId(),
                p.getClient().getId(),
                p.getClient().getFullName(),
                p.getFreelancer() != null ? p.getFreelancer().getId() : null,
                p.getFreelancer() != null ? p.getFreelancer().getFullName() : null,
                p.getCategory() != null ? p.getCategory().getId() : null,
                p.getCategory() != null ? p.getCategory().getName() : null,
                p.getTitle(),
                p.getDescription(),
                p.getBudgetMin(),
                p.getBudgetMax(),
                p.getContractModel(),
                p.getCurrency(),
                p.getDurationLabel(),
                p.getExperienceLevel(),
                p.getStatus(),
                p.getOverallProgress(),
                p.getStartDate(),
                p.getExpectedEndDate(),
                p.getActualEndDate(),
                skills,
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }
}
