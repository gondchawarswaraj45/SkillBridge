package com.skillbridge.repository;

import com.skillbridge.entity.ProjectTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectTransactionRepository extends JpaRepository<ProjectTransaction, Long> {
    List<ProjectTransaction> findByProjectIdOrderByCreatedAtDesc(Long projectId);
    Optional<ProjectTransaction> findByReferenceCode(String referenceCode);
}
