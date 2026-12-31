package com.skillbridge.repository;

import com.skillbridge.entity.ProjectReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectReportRepository extends JpaRepository<ProjectReport, Long> {
    List<ProjectReport> findByProjectIdOrderByGeneratedAtDescIdDesc(Long projectId);
    List<ProjectReport> findByProjectIdAndReportPeriodIgnoreCaseOrderByGeneratedAtDescIdDesc(
            Long projectId, String reportPeriod);
}
