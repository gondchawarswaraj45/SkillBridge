package com.skillbridge.repository;

import com.skillbridge.entity.Project;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ProjectRepository extends JpaRepository<Project, Long>, JpaSpecificationExecutor<Project> {
    Page<Project> findByClientIdOrderByCreatedAtDesc(Long clientId, Pageable pageable);
    Page<Project> findByFreelancerIdOrderByCreatedAtDesc(Long freelancerId, Pageable pageable);
}
