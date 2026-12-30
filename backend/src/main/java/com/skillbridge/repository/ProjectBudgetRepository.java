package com.skillbridge.repository;

import com.skillbridge.entity.ProjectBudget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProjectBudgetRepository extends JpaRepository<ProjectBudget, Long> {
    Optional<ProjectBudget> findByProjectId(Long projectId);
}
