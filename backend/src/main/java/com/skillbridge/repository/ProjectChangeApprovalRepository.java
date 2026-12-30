package com.skillbridge.repository;

import com.skillbridge.entity.ProjectChangeApproval;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectChangeApprovalRepository extends JpaRepository<ProjectChangeApproval, Long> {
    List<ProjectChangeApproval> findByChangeRequestIdOrderByDecidedAtAsc(Long changeRequestId);
    boolean existsByChangeRequestIdAndApproverRole(Long changeRequestId, String approverRole);
}
