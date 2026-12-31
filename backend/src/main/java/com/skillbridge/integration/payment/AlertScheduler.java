package com.skillbridge.integration.payment;

import com.skillbridge.entity.Project;
import com.skillbridge.entity.ProjectMilestone;
import com.skillbridge.entity.ProjectStatus;
import com.skillbridge.entity.ProjectTask;
import com.skillbridge.repository.ProjectMilestoneRepository;
import com.skillbridge.repository.ProjectRepository;
import com.skillbridge.repository.ProjectTaskRepository;
import com.skillbridge.websocket.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Set;

/**
 * Periodically scans active projects for overdue tasks, approaching milestones,
 * and unfunded near-term milestones, pushing notifications over DB + STOMP.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AlertScheduler {

    private static final Set<String> DONE_MS = Set.of("APPROVED", "PAID", "COMPLETED");

    private final ProjectRepository projectRepo;
    private final ProjectTaskRepository taskRepo;
    private final ProjectMilestoneRepository milestoneRepo;
    private final NotificationService notificationService;

    @Scheduled(cron = "${skillbridge.alerts.cron:0 30 * * * *}")
    public int scanAndEmitAlerts() {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        LocalDate soon = today.plusDays(3);
        int emitted = 0;

        List<Project> activeProjects = projectRepo.findAll().stream()
                .filter(p -> p.getStatus() == ProjectStatus.ACTIVE)
                .toList();

        for (Project p : activeProjects) {
            List<ProjectTask> overdueTasks = taskRepo.findByProjectIdOrderByCreatedAtAsc(p.getId()).stream()
                    .filter(t -> !"COMPLETED".equalsIgnoreCase(t.getStatus()) && !"CANCELLED".equalsIgnoreCase(t.getStatus()))
                    .filter(t -> t.getExpectedEndDate() != null && t.getExpectedEndDate().isBefore(today))
                    .toList();
            if (!overdueTasks.isEmpty() && p.getFreelancer() != null) {
                notificationService.pushProjectNotification(
                        p.getId(), p.getFreelancer().getId(), "FREELANCER", "DEADLINE",
                        overdueTasks.size() + " Overdue Task(s)",
                        "Project \"" + p.getTitle() + "\" has " + overdueTasks.size() + " overdue task(s)."
                );
                emitted++;
            }

            List<ProjectMilestone> milestones = milestoneRepo.findByProjectIdOrderByMilestoneNumberAsc(p.getId());
            for (ProjectMilestone ms : milestones) {
                if (DONE_MS.contains(ms.getStatus().toUpperCase())) continue;
                if (!ms.getDeadline().isAfter(soon)) {
                    if ("UNFUNDED".equalsIgnoreCase(ms.getPaymentStatus()) && p.getClient() != null) {
                        notificationService.pushProjectNotification(
                                p.getId(), p.getClient().getId(), "CLIENT", "PAYMENT",
                                "Unfunded Milestone Approaching: " + ms.getTitle(),
                                "Milestone #" + ms.getMilestoneNumber() + " due " + ms.getDeadline() + " awaits escrow funding."
                        );
                        emitted++;
                    } else if (p.getFreelancer() != null) {
                        notificationService.pushProjectNotification(
                                p.getId(), p.getFreelancer().getId(), "FREELANCER", "DEADLINE",
                                "Milestone Deadline Approaching: " + ms.getTitle(),
                                "Milestone #" + ms.getMilestoneNumber() + " is due on " + ms.getDeadline() + "."
                        );
                        emitted++;
                    }
                }
            }
        }
        if (emitted > 0) {
            log.info("AlertScheduler emitted {} monitoring alert notification(s)", emitted);
        }
        return emitted;
    }
}
