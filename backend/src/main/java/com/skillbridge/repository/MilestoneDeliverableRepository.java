package com.skillbridge.repository;

import com.skillbridge.entity.MilestoneDeliverable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MilestoneDeliverableRepository extends JpaRepository<MilestoneDeliverable, Long> {
    List<MilestoneDeliverable> findByMilestoneIdOrderBySubmittedAtDesc(Long milestoneId);
}
