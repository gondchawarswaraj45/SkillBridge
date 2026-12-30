package com.skillbridge.repository;

import com.skillbridge.entity.ProjectTestResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectTestResultRepository extends JpaRepository<ProjectTestResult, Long> {
    List<ProjectTestResult> findByTestCaseIdOrderByExecutedAtDesc(Long testCaseId);
    Optional<ProjectTestResult> findTopByTestCaseIdOrderByExecutedAtDesc(Long testCaseId);
}
