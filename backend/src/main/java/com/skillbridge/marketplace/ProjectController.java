package com.skillbridge.marketplace;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.ContractModel;
import com.skillbridge.entity.ExperienceLevel;
import com.skillbridge.entity.ProjectStatus;
import com.skillbridge.marketplace.ProjectDtos.*;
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

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
@Tag(name = "Projects Marketplace", description = "Search, post, edit, and manage marketplace projects")
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    @Operation(summary = "Search and filter marketplace projects")
    public ResponseEntity<ApiResponse<PageResponse<ProjectResponse>>> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) ProjectStatus status,
            @RequestParam(required = false) ContractModel contractModel,
            @RequestParam(required = false) ExperienceLevel experienceLevel,
            @RequestParam(required = false) BigDecimal minBudget,
            @RequestParam(required = false) BigDecimal maxBudget,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                projectService.search(q, categoryId, status, contractModel, experienceLevel, minBudget, maxBudget, sort, page, size)));
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "List projects owned by Client, assigned to Freelancer, or all for Admin")
    public ResponseEntity<ApiResponse<PageResponse<ProjectResponse>>> myProjects(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                projectService.myProjects(principal.getId(), principal.getRole(), page, size)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get public project details and required skills")
    public ResponseEntity<ApiResponse<ProjectResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(projectService.getById(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('CLIENT')")
    @Operation(summary = "Post a new project (CLIENT only)")
    public ResponseEntity<ApiResponse<ProjectResponse>> create(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody ProjectWriteRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(projectService.create(principal.getId(), req), "Project created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT')")
    @Operation(summary = "Edit project details (owning CLIENT only)")
    public ResponseEntity<ApiResponse<ProjectResponse>> update(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody ProjectWriteRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                projectService.update(principal.getId(), id, req), "Project updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CLIENT')")
    @Operation(summary = "Cancel/archive project (owning CLIENT only)")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> cancel(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long id
    ) {
        projectService.cancel(principal.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(Map.of("cancelled", true), "Project cancelled"));
    }
}
