package com.skillbridge.repository;

import com.skillbridge.entity.ScamReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ScamReportRepository extends JpaRepository<ScamReport, Long> {
    List<ScamReport> findByReporterIdOrderByCreatedAtDescIdDesc(Long reporterId);
    List<ScamReport> findAllByOrderByCreatedAtDescIdDesc();
    long countByStatusIn(List<String> statuses);
}
