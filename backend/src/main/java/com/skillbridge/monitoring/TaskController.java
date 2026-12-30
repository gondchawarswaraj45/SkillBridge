package com.skillbridge.monitoring;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.monitoring.TaskDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/monitoring/tasks")
@RequiredArgsConstructor
@Tag(name = "Task & Work Progress Monitoring", description = "Tasks (8 statuses), dependencies, cycle/prerequisite guards, comments & attachments")
public class TaskController {

    private final TaskService taskService;

    @GetMapping
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List tasks filtered by optional status or assignedUserId")
    public ResponseEntity<ApiResponse<List<TaskResponse>>> list(
            @PathVariable Long projectId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long assignedUserId
    ) {
        return ResponseEntity.ok(ApiResponse.success(taskService.list(projectId, status, assignedUserId)));
    }

    @PostMapping
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Create project task with optional prerequisite dependencies")
    public ResponseEntity<ApiResponse<TaskResponse>> create(
            @PathVariable Long projectId,
            @Valid @RequestBody CreateTaskRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(taskService.create(projectId, req), "Task created"));
    }

    @PutMapping("/{taskId}/status")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Update task status (enforces prerequisite completion & recomputes project progress)")
    public ResponseEntity<ApiResponse<TaskResponse>> updateStatus(
            @PathVariable Long projectId,
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskStatusRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(taskService.updateStatus(projectId, taskId, req), "Task updated"));
    }

    @PostMapping("/{taskId}/dependencies")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    @Operation(summary = "Attach prerequisite dependency (rejects circular cycles)")
    public ResponseEntity<ApiResponse<TaskResponse>> addDependency(
            @PathVariable Long projectId,
            @PathVariable Long taskId,
            @Valid @RequestBody AddDependencyRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                taskService.addDependency(projectId, taskId, req), "Dependency linked"));
    }

    @GetMapping("/{taskId}/comments")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    public ResponseEntity<ApiResponse<List<TaskCommentDto>>> listComments(
            @PathVariable Long projectId,
            @PathVariable Long taskId
    ) {
        return ResponseEntity.ok(ApiResponse.success(taskService.listComments(projectId, taskId)));
    }

    @PostMapping("/{taskId}/comments")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<TaskCommentDto>> addComment(
            @PathVariable Long projectId,
            @PathVariable Long taskId,
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody AddCommentRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(taskService.addComment(projectId, taskId, principal, req), "Comment added"));
    }

    @GetMapping("/{taskId}/attachments")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    public ResponseEntity<ApiResponse<List<TaskAttachmentDto>>> listAttachments(
            @PathVariable Long projectId,
            @PathVariable Long taskId
    ) {
        return ResponseEntity.ok(ApiResponse.success(taskService.listAttachments(projectId, taskId)));
    }

    @PostMapping("/{taskId}/attachments")
    @PreAuthorize("@projectAccess.isParticipant(#projectId, authentication)")
    public ResponseEntity<ApiResponse<TaskAttachmentDto>> addAttachment(
            @PathVariable Long projectId,
            @PathVariable Long taskId,
            @Valid @RequestBody AddAttachmentRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(taskService.addAttachment(projectId, taskId, req), "Attachment added"));
    }
}
