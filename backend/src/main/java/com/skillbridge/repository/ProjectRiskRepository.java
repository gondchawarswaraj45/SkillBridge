package com.skillbridge.repository;

import com.skillbridge.entity.ProjectRisk;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectRiskRepository extends JpaRepository<ProjectRisk, Long> {
    List<ProjectRisk> findByProjectIdOrderByRiskScoreDesc(Long projectId);
}
