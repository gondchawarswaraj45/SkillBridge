package com.skillbridge.monitoring;

import com.skillbridge.entity.Project;
import com.skillbridge.entity.ProjectStatus;
import com.skillbridge.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Periodically persists immutable ProjectHealthSnapshot rows for all ACTIVE projects.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class HealthSnapshotScheduler {

    private final ProjectRepository projectRepository;
    private final EvmCalculationService evmService;

    @Scheduled(cron = "${skillbridge.monitoring.health-cron:0 0 * * * *}")
    public void captureActiveProjectSnapshots() {
        List<Project> activeProjects = projectRepository.findAll().stream()
                .filter(p -> p.getStatus() == ProjectStatus.ACTIVE)
                .toList();
        int captured = 0;
        for (Project p : activeProjects) {
            try {
                evmService.captureSnapshot(p.getId());
                captured++;
            } catch (Exception ex) {
                log.warn("Failed to capture health snapshot for project {}: {}", p.getId(), ex.getMessage());
            }
        }
        if (captured > 0) {
            log.info("Captured {} project health snapshot(s)", captured);
        }
    }
}
