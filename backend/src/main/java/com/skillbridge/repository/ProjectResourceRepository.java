package com.skillbridge.repository;

import com.skillbridge.entity.ProjectResource;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectResourceRepository extends JpaRepository<ProjectResource, Long> {
    List<ProjectResource> findByProjectIdOrderByMemberNameAsc(Long projectId);
}
