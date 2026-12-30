package com.skillbridge.repository;

import com.skillbridge.entity.ProjectApproval;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectApprovalRepository extends JpaRepository<ProjectApproval, Long> {
    List<ProjectApproval> findByProjectIdOrderByApprovedAtDescIdDesc(Long projectId);
    List<ProjectApproval> findByProjectIdAndEntityTypeIgnoreCaseOrderByApprovedAtDescIdDesc(
            Long projectId, String entityType);
    List<ProjectApproval> findByProjectIdAndEntityTypeIgnoreCaseAndEntityIdOrderByApprovedAtDescIdDesc(
            Long projectId, String entityType, Long entityId);
}
