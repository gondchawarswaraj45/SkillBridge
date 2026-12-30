package com.skillbridge.repository;

import com.skillbridge.entity.ProjectHealthSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectHealthSnapshotRepository extends JpaRepository<ProjectHealthSnapshot, Long> {
    List<ProjectHealthSnapshot> findByProjectIdOrderByCapturedAtDescIdDesc(Long projectId);
    Optional<ProjectHealthSnapshot> findFirstByProjectIdOrderByCapturedAtDescIdDesc(Long projectId);
}
