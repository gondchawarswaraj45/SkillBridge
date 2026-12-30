package com.skillbridge.repository;

import com.skillbridge.entity.ProjectFeature;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectFeatureRepository extends JpaRepository<ProjectFeature, Long> {
    List<ProjectFeature> findByProjectIdOrderByCreatedAtAsc(Long projectId);
    long countByProjectIdAndStatus(Long projectId, String status);
    long countByProjectId(Long projectId);
}
