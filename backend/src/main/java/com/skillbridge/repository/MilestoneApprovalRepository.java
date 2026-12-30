package com.skillbridge.repository;

import com.skillbridge.entity.MilestoneApproval;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MilestoneApprovalRepository extends JpaRepository<MilestoneApproval, Long> {
    List<MilestoneApproval> findByMilestoneIdOrderByDecidedAtDesc(Long milestoneId);
}
