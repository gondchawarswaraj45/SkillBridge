package com.skillbridge.repository;

import com.skillbridge.entity.ProjectDeliverable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectDeliverableRepository extends JpaRepository<ProjectDeliverable, Long> {
    List<ProjectDeliverable> findByProjectIdOrderByCreatedAtDescIdDesc(Long projectId);
}
