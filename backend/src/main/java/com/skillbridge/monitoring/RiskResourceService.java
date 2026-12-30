package com.skillbridge.monitoring;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.monitoring.RiskResourceDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RiskResourceService {

    private static final Set<String> RISK_CATEGORIES = Set.of(
            "SCHEDULE", "BUDGET", "TECHNICAL", "QUALITY", "COMMUNICATION", "RESOURCE", "SECURITY", "SCOPE"
    );

    private final ProjectRiskRepository riskRepo;
    private final ProjectIssueRepository issueRepo;
    private final ProjectResourceRepository resourceRepo;
    private final ProjectAssignmentRepository assignmentRepo;
    private final ProjectRepository projectRepo;
    private final ProjectTaskRepository taskRepo;
    private final UserRepository userRepo;

    @Transactional(readOnly = true)
    public RiskOverviewResponse getRiskOverview(Long projectId) {
        var risks = riskRepo.findByProjectIdOrderByRiskScoreDesc(projectId);
        var issues = issueRepo.findByProjectIdOrderByCreatedAtDesc(projectId);
        int highRisks = (int) risks.stream().filter(r -> r.getRiskScore() >= 60 && !"RESOLVED".equals(r.getStatus())).count();
        int openIssues = (int) issues.stream().filter(i -> !"CLOSED".equals(i.getStatus()) && !"RESOLVED".equals(i.getStatus())).count();
        return new RiskOverviewResponse(
                projectId, highRisks, openIssues,
                risks.stream().map(RiskDto::from).toList(),
                issues.stream().map(IssueDto::from).toList()
        );
    }

    @Transactional
    public RiskDto createRisk(Long projectId, CustomUserPrincipal principal, CreateRiskRequest req) {
        String cat = req.category().trim().toUpperCase();
        if (!RISK_CATEGORIES.contains(cat)) {
            throw new BadRequestException("Unsupported risk category: " + cat);
        }
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User owner = userRepo.findById(principal.getId()).orElse(null);

        String prob = req.probability().trim().toUpperCase();
        String impact = req.impact().trim().toUpperCase();
        int score = levelWeight(prob) * levelWeight(impact) * 10; // LOW=1, MEDIUM=2, HIGH=3 -> 10..90

        ProjectRisk saved = riskRepo.save(ProjectRisk.builder()
                .project(project)
                .ownerUser(owner)
                .title(req.title().trim())
                .description(req.description().trim())
                .category(cat)
                .probability(prob)
                .impact(impact)
                .riskScore(score)
                .responsiblePerson(req.responsiblePerson())
                .mitigationPlan(req.mitigationPlan())
                .status("OPEN")
                .build());
        return RiskDto.from(saved);
    }

    @Transactional
    public RiskDto updateRiskStatus(Long projectId, Long riskId, UpdateStatusRequest req) {
        ProjectRisk r = riskRepo.findById(riskId)
                .orElseThrow(() -> new ResourceNotFoundException("Risk not found: " + riskId));
        if (!r.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Risk does not belong to project " + projectId);
        }
        r.setStatus(req.status().trim().toUpperCase());
        if (req.notes() != null) r.setMitigationPlan(req.notes());
        return RiskDto.from(riskRepo.save(r));
    }

    @Transactional
    public IssueDto reportIssue(Long projectId, CustomUserPrincipal principal, CreateIssueRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User reporter = userRepo.findById(principal.getId()).orElse(null);

        ProjectIssue saved = issueRepo.save(ProjectIssue.builder()
                .project(project)
                .reportedByUser(reporter)
                .reportedBy(principal.getFullName())
                .title(req.title().trim())
                .description(req.description().trim())
                .priority(req.priority().trim().toUpperCase())
                .assignedPerson(req.assignedPerson())
                .resolutionDeadline(req.resolutionDeadline())
                .status("OPEN")
                .build());
        return IssueDto.from(saved);
    }

    @Transactional
    public IssueDto updateIssueStatus(Long projectId, Long issueId, UpdateStatusRequest req) {
        ProjectIssue i = issueRepo.findById(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue not found: " + issueId));
        if (!i.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Issue does not belong to project " + projectId);
        }
        i.setStatus(req.status().trim().toUpperCase());
        if (req.notes() != null) i.setResolutionNotes(req.notes());
        return IssueDto.from(issueRepo.save(i));
    }

    @Transactional(readOnly = true)
    public List<ResourceUtilizationDto> listResources(Long projectId) {
        return resourceRepo.findByProjectIdOrderByMemberNameAsc(projectId).stream()
                .map(res -> {
                    var assigns = assignmentRepo.findByResourceId(res.getId());
                    BigDecimal allocated = assigns.stream()
                            .map(ProjectAssignment::getAllocatedHours)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    int util = res.getWeeklyCapacityHours() <= 0 ? 0
                            : allocated.multiply(BigDecimal.valueOf(100))
                            .divide(BigDecimal.valueOf(res.getWeeklyCapacityHours()), 0, RoundingMode.HALF_UP)
                            .intValue();
                    return new ResourceUtilizationDto(
                            res.getId(), res.getMemberName(), res.getRoleTitle(),
                            res.getAvailabilityPercent(), res.getWeeklyCapacityHours(),
                            allocated, util, assigns.size()
                    );
                })
                .toList();
    }

    @Transactional
    public ResourceUtilizationDto addResource(Long projectId, CreateResourceRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        User user = req.userId() != null ? userRepo.findById(req.userId()).orElse(null) : null;
        ProjectResource saved = resourceRepo.save(ProjectResource.builder()
                .project(project)
                .user(user)
                .memberName(req.memberName().trim())
                .roleTitle(req.roleTitle().trim())
                .availabilityPercent(req.availabilityPercent() != null ? req.availabilityPercent() : 100)
                .weeklyCapacityHours(req.weeklyCapacityHours() != null ? req.weeklyCapacityHours() : 40)
                .build());
        return new ResourceUtilizationDto(
                saved.getId(), saved.getMemberName(), saved.getRoleTitle(),
                saved.getAvailabilityPercent(), saved.getWeeklyCapacityHours(),
                BigDecimal.ZERO, 0, 0
        );
    }

    @Transactional
    public void assignTask(Long projectId, AssignTaskRequest req) {
        ProjectResource res = resourceRepo.findById(req.resourceId())
                .orElseThrow(() -> new ResourceNotFoundException("Resource not found: " + req.resourceId()));
        ProjectTask task = taskRepo.findById(req.taskId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + req.taskId()));
        if (!res.getProject().getId().equals(projectId) || !task.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Resource and task must belong to project " + projectId);
        }
        assignmentRepo.save(ProjectAssignment.builder()
                .resource(res)
                .task(task)
                .allocatedHours(req.allocatedHours())
                .build());
    }

    private int levelWeight(String level) {
        return switch (level) {
            case "CRITICAL" -> 4;
            case "HIGH" -> 3;
            case "MEDIUM" -> 2;
            default -> 1;
        };
    }
}
