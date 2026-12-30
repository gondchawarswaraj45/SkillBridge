package com.skillbridge.repository;

import com.skillbridge.entity.ProjectActivity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectActivityRepository extends JpaRepository<ProjectActivity, Long> {
    Page<ProjectActivity> findByProjectIdOrderByCreatedAtDescIdDesc(Long projectId, Pageable pageable);
    Page<ProjectActivity> findByProjectIdAndActivityKindIgnoreCaseOrderByCreatedAtDescIdDesc(
            Long projectId, String activityKind, Pageable pageable);
}
