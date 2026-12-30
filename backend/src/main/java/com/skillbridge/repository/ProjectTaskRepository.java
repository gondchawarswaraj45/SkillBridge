package com.skillbridge.repository;

import com.skillbridge.entity.ProjectTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectTaskRepository extends JpaRepository<ProjectTask, Long> {
    List<ProjectTask> findByProjectIdOrderByCreatedAtAsc(Long projectId);
    List<ProjectTask> findByProjectIdAndStatusOrderByCreatedAtAsc(Long projectId, String status);
    List<ProjectTask> findByProjectIdAndAssignedUserIdOrderByCreatedAtAsc(Long projectId, Long assignedUserId);
    long countByProjectIdAndStatus(Long projectId, String status);
}
