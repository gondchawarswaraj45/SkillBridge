package com.skillbridge.repository;

import com.skillbridge.entity.ProjectIssue;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectIssueRepository extends JpaRepository<ProjectIssue, Long> {
    List<ProjectIssue> findByProjectIdOrderByCreatedAtDesc(Long projectId);
}
