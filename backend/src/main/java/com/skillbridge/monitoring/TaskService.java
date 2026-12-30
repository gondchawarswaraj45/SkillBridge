package com.skillbridge.monitoring;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.monitoring.TaskDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class TaskService {

    private static final Set<String> VALID_STATUSES = Set.of(
            "BACKLOG", "TODO", "IN_PROGRESS", "BLOCKED", "IN_REVIEW", "REVISION", "COMPLETED", "CANCELLED"
    );
    private static final Set<String> GATED_STATUSES = Set.of("IN_PROGRESS", "IN_REVIEW", "COMPLETED");

    private final ProjectTaskRepository taskRepo;
    private final TaskDependencyRepository depRepo;
    private final TaskCommentRepository commentRepo;
    private final TaskAttachmentRepository attachmentRepo;
    private final ProjectRepository projectRepo;
    private final ProjectFeatureRepository featureRepo;
    private final UserRepository userRepo;

    @Transactional(readOnly = true)
    public List<TaskResponse> list(Long projectId, String status, Long assignedUserId) {
        List<ProjectTask> tasks;
        if (assignedUserId != null) {
            tasks = taskRepo.findByProjectIdAndAssignedUserIdOrderByCreatedAtAsc(projectId, assignedUserId);
        } else if (status != null && !status.isBlank()) {
            tasks = taskRepo.findByProjectIdAndStatusOrderByCreatedAtAsc(projectId, status.trim().toUpperCase());
        } else {
            tasks = taskRepo.findByProjectIdOrderByCreatedAtAsc(projectId);
        }
        return tasks.stream().map(this::toResponse).toList();
    }

    @Transactional
    public TaskResponse create(Long projectId, CreateTaskRequest req) {
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        ProjectFeature feature = req.featureId() != null
                ? featureRepo.findById(req.featureId()).orElse(null)
                : null;
        User assignee = req.assignedUserId() != null
                ? userRepo.findById(req.assignedUserId()).orElse(null)
                : project.getFreelancer();

        boolean hasDeps = req.dependsOnTaskIds() != null && !req.dependsOnTaskIds().isEmpty();
        ProjectTask task = taskRepo.save(ProjectTask.builder()
                .project(project)
                .feature(feature)
                .assignedUser(assignee)
                .assignedPerson(req.assignedPerson() != null ? req.assignedPerson() : (assignee != null ? assignee.getFullName() : null))
                .title(req.title().trim())
                .description(req.description())
                .priority(req.priority() != null ? req.priority().trim().toUpperCase() : "MEDIUM")
                .assignedDate(LocalDate.now())
                .expectedStartDate(req.expectedStartDate())
                .expectedEndDate(req.expectedEndDate())
                .expectedDurationDays(req.expectedDurationDays() != null ? req.expectedDurationDays() : 1)
                .estimatedHours(req.estimatedHours() != null ? req.estimatedHours() : BigDecimal.ZERO)
                .recurring(req.recurring() != null ? req.recurring().trim().toUpperCase() : "NONE")
                .status(hasDeps ? "BLOCKED" : "TODO")
                .progressPercent(0)
                .build());

        if (hasDeps) {
            for (Long depId : req.dependsOnTaskIds().stream().distinct().toList()) {
                attachDependency(projectId, task, depId);
            }
        }
        recomputeProjectProgress(project);
        return toResponse(task);
    }

    @Transactional
    public TaskResponse updateStatus(Long projectId, Long taskId, UpdateTaskStatusRequest req) {
        ProjectTask task = getScoped(projectId, taskId);
        String nextStatus = req.status().trim().toUpperCase();
        if (!VALID_STATUSES.contains(nextStatus)) {
            throw new BadRequestException("Unsupported task status: " + nextStatus);
        }

        // Enforce prerequisite completion before starting/reviewing/completing
        if (GATED_STATUSES.contains(nextStatus)) {
            for (TaskDependency dep : depRepo.findByTaskId(taskId)) {
                ProjectTask prereq = dep.getDependsOnTask();
                if (!"COMPLETED".equals(prereq.getStatus())) {
                    throw new ConflictException(
                            "Task is blocked by incomplete prerequisite #" + prereq.getId() + " ('" + prereq.getTitle() + "')");
                }
            }
        }

        if ("IN_PROGRESS".equals(nextStatus) && task.getActualStartDate() == null) {
            task.setActualStartDate(LocalDate.now());
        }
        if ("COMPLETED".equals(nextStatus)) {
            LocalDate today = LocalDate.now();
            task.setActualEndDate(today);
            if (task.getActualStartDate() != null) {
                task.setActualDurationDays((int) Math.max(1, ChronoUnit.DAYS.between(task.getActualStartDate(), today) + 1));
            }
            task.setProgressPercent(100);
        } else if (req.progressPercent() != null) {
            task.setProgressPercent(req.progressPercent());
        }

        task.setStatus(nextStatus);
        taskRepo.save(task);
        recomputeProjectProgress(task.getProject());
        return toResponse(task);
    }

    @Transactional
    public TaskResponse addDependency(Long projectId, Long taskId, AddDependencyRequest req) {
        ProjectTask task = getScoped(projectId, taskId);
        attachDependency(projectId, task, req.dependsOnTaskId());
        return toResponse(task);
    }

    @Transactional
    public TaskCommentDto addComment(Long projectId, Long taskId, CustomUserPrincipal principal, AddCommentRequest req) {
        ProjectTask task = getScoped(projectId, taskId);
        User author = userRepo.findById(principal.getId()).orElse(null);
        TaskComment saved = commentRepo.save(TaskComment.builder()
                .task(task)
                .authorUser(author)
                .authorName(principal.getFullName())
                .authorRole(principal.getRole().name())
                .commentText(req.commentText().trim())
                .build());
        return TaskCommentDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<TaskCommentDto> listComments(Long projectId, Long taskId) {
        getScoped(projectId, taskId);
        return commentRepo.findByTaskIdOrderByCreatedAtAsc(taskId).stream().map(TaskCommentDto::from).toList();
    }

    @Transactional
    public TaskAttachmentDto addAttachment(Long projectId, Long taskId, AddAttachmentRequest req) {
        ProjectTask task = getScoped(projectId, taskId);
        TaskAttachment saved = attachmentRepo.save(TaskAttachment.builder()
                .task(task)
                .fileName(req.fileName().trim())
                .fileUrl(req.fileUrl().trim())
                .fileSize(req.fileSize())
                .build());
        return TaskAttachmentDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<TaskAttachmentDto> listAttachments(Long projectId, Long taskId) {
        getScoped(projectId, taskId);
        return attachmentRepo.findByTaskIdOrderByUploadedAtDesc(taskId).stream().map(TaskAttachmentDto::from).toList();
    }

    private void attachDependency(Long projectId, ProjectTask task, Long prereqId) {
        if (task.getId().equals(prereqId)) {
            throw new BadRequestException("A task cannot depend on itself");
        }
        ProjectTask prereq = getScoped(projectId, prereqId);
        if (depRepo.existsByTaskIdAndDependsOnTaskId(task.getId(), prereqId)) {
            return;
        }
        if (createsCycle(task.getId(), prereqId)) {
            throw new ConflictException("Adding dependency would create a circular task dependency");
        }
        depRepo.save(TaskDependency.builder().task(task).dependsOnTask(prereq).build());
        if (!"COMPLETED".equals(prereq.getStatus()) && "TODO".equals(task.getStatus())) {
            task.setStatus("BLOCKED");
            taskRepo.save(task);
        }
    }

    private boolean createsCycle(Long targetTaskId, Long candidatePrereqId) {
        Deque<Long> stack = new ArrayDeque<>();
        Set<Long> visited = new HashSet<>();
        stack.push(candidatePrereqId);
        while (!stack.isEmpty()) {
            Long cur = stack.pop();
            if (cur.equals(targetTaskId)) return true;
            if (!visited.add(cur)) continue;
            for (TaskDependency dep : depRepo.findByTaskId(cur)) {
                stack.push(dep.getDependsOnTask().getId());
            }
        }
        return false;
    }

    private void recomputeProjectProgress(Project project) {
        List<ProjectTask> all = taskRepo.findByProjectIdOrderByCreatedAtAsc(project.getId()).stream()
                .filter(t -> !"CANCELLED".equals(t.getStatus()))
                .toList();
        if (all.isEmpty()) return;
        int avg = (int) Math.round(all.stream().mapToInt(ProjectTask::getProgressPercent).average().orElse(0));
        project.setOverallProgress(avg);
        projectRepo.save(project);
    }

    private ProjectTask getScoped(Long projectId, Long taskId) {
        ProjectTask task = taskRepo.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + taskId));
        if (!task.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Task does not belong to project " + projectId);
        }
        return task;
    }

    private TaskResponse toResponse(ProjectTask t) {
        List<Long> depIds = depRepo.findByTaskId(t.getId()).stream()
                .map(d -> d.getDependsOnTask().getId())
                .toList();
        return TaskResponse.from(t, depIds);
    }
}
