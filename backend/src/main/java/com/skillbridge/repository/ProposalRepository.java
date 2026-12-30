package com.skillbridge.repository;

import com.skillbridge.entity.Proposal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProposalRepository extends JpaRepository<Proposal, Long> {
    boolean existsByProjectIdAndFreelancerId(Long projectId, Long freelancerId);
    Optional<Proposal> findByProjectIdAndFreelancerId(Long projectId, Long freelancerId);
    List<Proposal> findByProjectIdOrderBySubmittedAtDesc(Long projectId);
    Page<Proposal> findByFreelancerIdOrderBySubmittedAtDesc(Long freelancerId, Pageable pageable);
}
