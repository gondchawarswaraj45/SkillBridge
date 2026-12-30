package com.skillbridge.repository;

import com.skillbridge.entity.ProjectBug;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectBugRepository extends JpaRepository<ProjectBug, Long> {
    List<ProjectBug> findByProjectIdOrderByReportedDateDescIdDesc(Long projectId);
    long countByProjectIdAndSeverityAndStatusNot(Long projectId, String severity, String status);
}
