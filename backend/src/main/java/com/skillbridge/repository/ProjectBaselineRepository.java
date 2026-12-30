package com.skillbridge.repository;

import com.skillbridge.entity.ProjectBaseline;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProjectBaselineRepository extends JpaRepository<ProjectBaseline, Long> {
    Optional<ProjectBaseline> findByProjectId(Long projectId);
}
