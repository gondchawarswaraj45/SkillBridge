package com.skillbridge.repository;

import com.skillbridge.entity.ProjectTestCase;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectTestCaseRepository extends JpaRepository<ProjectTestCase, Long> {
    List<ProjectTestCase> findByProjectIdOrderByCreatedAtAsc(Long projectId);
}
