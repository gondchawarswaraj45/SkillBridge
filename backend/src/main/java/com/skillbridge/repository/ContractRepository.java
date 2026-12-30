package com.skillbridge.repository;

import com.skillbridge.entity.Contract;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ContractRepository extends JpaRepository<Contract, Long> {
    Optional<Contract> findByProjectId(Long projectId);
    Optional<Contract> findByProposalId(Long proposalId);
    Page<Contract> findByClientIdOrFreelancerIdOrderByCreatedAtDesc(Long clientId, Long freelancerId, Pageable pageable);
}
