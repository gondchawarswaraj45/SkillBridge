package com.skillbridge.integration.ai;

import com.skillbridge.entity.Project;
import com.skillbridge.entity.ProjectReport;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.integration.ai.AiModels.AiRequest;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import com.skillbridge.integration.ai.AiToolsDtos.AiMeta;
import com.skillbridge.integration.ai.ProjectAiDtos.*;
import com.skillbridge.monitoring.BudgetDtos.BudgetOverviewResponse;
import com.skillbridge.monitoring.EvmCalculationService.ComputedMetrics;
import com.skillbridge.repository.ProjectReportRepository;
import com.skillbridge.repository.ProjectRepository;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ProjectAiAssistantService {

    private static final Set<String> REPORT_PERIODS = Set.of("DAILY", "WEEKLY", "MONTHLY");

    private final ProjectMonitoringTools tools;
    private final AiRouterService routerService;
    private final ProjectRepository projectRepo;
    private final ProjectReportRepository reportRepo;

    @Transactional(readOnly = true)
    public MonitoringAiResponse askAssistant(
            Long projectId,
            CustomUserPrincipal principal,
            MonitoringAiQueryRequest req
    ) {
        String question = req.question().trim();
        String lower = question.toLowerCase(Locale.ROOT);

        List<String> toolsInvoked = new ArrayList<>();
        ComputedMetrics m = tools.getHealthAndEvmTool(projectId);
        toolsInvoked.add("getHealthAndEvmTool");

        Optional<BudgetOverviewResponse> budgetOpt = tools.getBudgetSnapshotTool(projectId);
        toolsInvoked.add("getBudgetSnapshotTool");

        List<String> incompleteFeatures = tools.getIncompleteFeaturesTool(projectId);
        toolsInvoked.add("getIncompleteFeaturesTool");

        List<String> blockedTasks = tools.getBlockedAndOverdueTasksTool(projectId);
        toolsInvoked.add("getBlockedAndOverdueTasksTool");

        List<String> openMilestones = tools.getAttentionMilestonesTool(projectId);
        toolsInvoked.add("getAttentionMilestonesTool");

        List<String> topRisks = tools.getTopRisksTool(projectId);
        toolsInvoked.add("getTopRisksTool");

        List<String> openIssues = tools.getOpenIssuesTool(projectId);
        toolsInvoked.add("getOpenIssuesTool");

        // Verified factual bullets (100% live DB metrics)
        List<String> verifiedFacts = new ArrayList<>();
        verifiedFacts.add("Health: " + m.healthStatus() + " (score " + m.healthScore() + "/100)");
        verifiedFacts.add("Progress: " + m.overallProgress() + "% completed | Time elapsed: " + m.timeElapsedPercent() + "%");
        verifiedFacts.add("Tasks: " + m.tasksCompleted() + "/" + m.totalTasks() + " completed (" + m.overdueTasks() + " overdue)");
        verifiedFacts.add("Features: " + m.featuresCompleted() + "/" + m.totalFeatures() + " approved");
        verifiedFacts.add("Milestones: " + m.milestonesCompleted() + "/" + m.totalMilestones() + " completed");
        verifiedFacts.add("Quality: " + m.qualityScore() + "/100 (" + m.openBugs() + " open bugs, " + m.criticalBugs() + " critical)");
        verifiedFacts.add("EVM: PV=" + m.evm().plannedValue() + ", EV=" + m.evm().earnedValue() + ", AC=" + m.evm().actualCost()
                + ", SPI=" + m.evm().spi() + ", CPI=" + m.evm().cpi());
        budgetOpt.ifPresent(b -> verifiedFacts.add("Budget: revised=" + b.revisedContractAmount()
                + ", funded=" + b.fundedAmount() + ", released=" + b.releasedAmount()
                + ", remainingUnfunded=" + b.remainingUnfundedBudget()));

        // Clearly labeled advisory predictions (never presented as verified facts)
        List<String> predictions = buildPredictions(m, blockedTasks);
        List<String> actions = buildRecommendedActions(m, blockedTasks, incompleteFeatures, topRisks);

        String groundingPrompt = "Question: " + question
                + "\n\n[VERIFIED PROJECT FACTS]\n- " + String.join("\n- ", verifiedFacts)
                + "\n\n[HEALTH REASONS]\n- " + String.join("\n- ", m.healthReasons())
                + (incompleteFeatures.isEmpty() ? "" : "\n\n[INCOMPLETE FEATURES]\n- " + String.join("\n- ", incompleteFeatures))
                + (blockedTasks.isEmpty() ? "" : "\n\n[BLOCKED/OVERDUE TASKS]\n- " + String.join("\n- ", blockedTasks))
                + (openMilestones.isEmpty() ? "" : "\n\n[MILESTONES NEEDING ATTENTION]\n- " + String.join("\n- ", openMilestones))
                + (topRisks.isEmpty() ? "" : "\n\n[OPEN RISKS]\n- " + String.join("\n- ", topRisks))
                + (openIssues.isEmpty() ? "" : "\n\n[OPEN ISSUES]\n- " + String.join("\n- ", openIssues))
                + "\n\n[ESTIMATES / PREDICTIONS]\n- " + String.join("\n- ", predictions);

        AiRequest aiReq = new AiRequest(
                "MONITORING_ASSISTANT",
                "Answer ONLY from the provided verified project facts. Clearly label forecasts as estimates. Never claim to approve contracts, change budgets, or release payments.",
                groundingPrompt,
                principal.getId(),
                principal.getFullName(),
                principal.getRole().name(),
                Map.of("projectId", projectId)
        );

        AiResponse aiRes = routerService.execute(aiReq, sanitized -> offlineAnswer(lower, m, budgetOpt, incompleteFeatures, blockedTasks, openMilestones, topRisks, predictions));
        AiMeta meta = new AiMeta(aiRes.provider(), aiRes.model(), aiRes.fallbackUsed(), true, aiRes.advisorNotes(), aiRes.latencyMs());

        return new MonitoringAiResponse(
                projectId, question, aiRes.content(), verifiedFacts, predictions, actions, toolsInvoked, true, meta);
    }

    @Transactional
    public ProjectReportDto generateReport(
            Long projectId,
            CustomUserPrincipal principal,
            GenerateReportRequest req
    ) {
        String period = req.reportPeriod().trim().toUpperCase(Locale.ROOT);
        if (!REPORT_PERIODS.contains(period)) {
            throw new BadRequestException("reportPeriod must be DAILY, WEEKLY, or MONTHLY");
        }
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));

        ComputedMetrics m = tools.getHealthAndEvmTool(projectId);
        Optional<BudgetOverviewResponse> budgetOpt = tools.getBudgetSnapshotTool(projectId);
        List<String> incompleteFeatures = tools.getIncompleteFeaturesTool(projectId);
        List<String> blockedTasks = tools.getBlockedAndOverdueTasksTool(projectId);
        List<String> topRisks = tools.getTopRisksTool(projectId);
        List<String> openIssues = tools.getOpenIssuesTool(projectId);
        List<String> predictions = buildPredictions(m, blockedTasks);
        List<String> actions = buildRecommendedActions(m, blockedTasks, incompleteFeatures, topRisks);

        String markdown = buildMarkdownReport(project.getTitle(), period, m, budgetOpt,
                incompleteFeatures, blockedTasks, topRisks, openIssues, predictions, actions);

        // Route a compact executive summary pass through advisor pipeline for auditability
        AiRequest auditReq = new AiRequest(
                "AI_REPORT_" + period,
                "Generate concise advisory executive note for " + period + " report.",
                "Project: " + project.getTitle() + " | Health: " + m.healthStatus() + " | Progress: " + m.overallProgress()
                        + "% | SPI: " + m.evm().spi() + " | CPI: " + m.evm().cpi(),
                principal.getId(), principal.getFullName(), principal.getRole().name(),
                Map.of("projectId", projectId, "period", period)
        );
        AiResponse res = routerService.execute(auditReq, r -> new AiResponse(
                "Advisory note: Prioritize overdue/blocked tasks and human review of pending approvals.",
                "OFFLINE_FALLBACK", "skillbridge-report-engine-v1", true, true,
                List.of("OFFLINE_REPORT"), 0L, Instant.now()));

        String fullMarkdown = markdown + "\n\n---\n**AI Executive Note (Estimate / " + res.provider() + "):** "
                + res.content() + "\n";

        ProjectReport saved = reportRepo.save(ProjectReport.builder()
                .project(project)
                .reportPeriod(period)
                .reportMarkdown(fullMarkdown)
                .generatedBy(res.provider() + " (" + principal.getFullName() + ")")
                .build());

        return ProjectReportDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ProjectReportDto> listReports(Long projectId, String period) {
        List<ProjectReport> rows = (period != null && !period.isBlank())
                ? reportRepo.findByProjectIdAndReportPeriodIgnoreCaseOrderByGeneratedAtDescIdDesc(projectId, period.trim())
                : reportRepo.findByProjectIdOrderByGeneratedAtDescIdDesc(projectId);
        return rows.stream().map(ProjectReportDto::from).toList();
    }

    private List<String> buildPredictions(ComputedMetrics m, List<String> blockedTasks) {
        List<String> preds = new ArrayList<>();
        if (m.evm().estimatedDelayDays() > 0) {
            preds.add("Estimate: Completion may slip by approximately " + m.evm().estimatedDelayDays()
                    + " day(s) relative to " + m.evm().revisedDeadline()
                    + (blockedTasks.isEmpty() ? "." : " while " + blockedTasks.size() + " blocked/overdue task(s) remain open."));
        } else {
            preds.add("Estimate: Project is tracking on or ahead of its current baseline deadline (" + m.evm().revisedDeadline() + ").");
        }
        if (m.evm().estimateAtCompletion().compareTo(m.evm().bac()) > 0) {
            BigDecimal overrun = m.evm().estimateAtCompletion().subtract(m.evm().bac());
            preds.add("Estimate: Forecast final cost (EAC) is " + m.evm().estimateAtCompletion()
                    + " (potential overrun of " + overrun + " above BAC " + m.evm().bac() + ").");
        } else {
            preds.add("Estimate: Forecast final cost (EAC) of " + m.evm().estimateAtCompletion()
                    + " remains within BAC (" + m.evm().bac() + ").");
        }
        return preds;
    }

    private List<String> buildRecommendedActions(
            ComputedMetrics m,
            List<String> blockedTasks,
            List<String> incompleteFeatures,
            List<String> topRisks
    ) {
        List<String> actions = new ArrayList<>();
        if (m.criticalBugs() > 0) actions.add("Triage and resolve " + m.criticalBugs() + " critical bug(s) before approving pending deliverables.");
        if (!blockedTasks.isEmpty()) actions.add("Unblock or reassign " + blockedTasks.size() + " blocked/overdue task(s).");
        if (!topRisks.isEmpty()) actions.add("Review mitigation owners for " + topRisks.size() + " open project risk(s).");
        if (m.pendingChangeRequests() > 0) actions.add("Complete dual Client/Freelancer review on " + m.pendingChangeRequests() + " pending change request(s).");
        if (!incompleteFeatures.isEmpty() && actions.isEmpty()) actions.add("Continue progress on remaining " + incompleteFeatures.size() + " incomplete feature(s).");
        if (actions.isEmpty()) actions.add("Maintain current cadence and capture a periodic health snapshot.");
        return actions;
    }

    private AiResponse offlineAnswer(
            String qLower,
            ComputedMetrics m,
            Optional<BudgetOverviewResponse> budgetOpt,
            List<String> incompleteFeatures,
            List<String> blockedTasks,
            List<String> openMilestones,
            List<String> topRisks,
            List<String> predictions
    ) {
        StringBuilder sb = new StringBuilder();
        if (qLower.contains("budget") || qLower.contains("cost") || qLower.contains("spent")) {
            sb.append("Verified budget facts: ");
            budgetOpt.ifPresentOrElse(
                    b -> sb.append("Revised=").append(b.revisedContractAmount())
                            .append(", Funded=").append(b.fundedAmount())
                            .append(", Released=").append(b.releasedAmount())
                            .append(", Remaining Unfunded=").append(b.remainingUnfundedBudget()).append(". "),
                    () -> sb.append("Budget ledger not yet initialized. "));
        } else if (qLower.contains("feature") || qLower.contains("incomplete")) {
            sb.append("Incomplete features (").append(incompleteFeatures.size()).append("): ")
                    .append(incompleteFeatures.isEmpty() ? "None." : String.join("; ", incompleteFeatures)).append(" ");
        } else if (qLower.contains("block") || qLower.contains("overdue") || qLower.contains("task")) {
            sb.append("Blocked/overdue tasks (").append(blockedTasks.size()).append("): ")
                    .append(blockedTasks.isEmpty() ? "None." : String.join("; ", blockedTasks)).append(" ");
        } else if (qLower.contains("milestone")) {
            sb.append("Milestones requiring attention (").append(openMilestones.size()).append("): ")
                    .append(openMilestones.isEmpty() ? "None." : String.join("; ", openMilestones)).append(" ");
        } else if (qLower.contains("risk")) {
            sb.append("Open risks (").append(topRisks.size()).append("): ")
                    .append(topRisks.isEmpty() ? "None." : String.join("; ", topRisks)).append(" ");
        } else {
            sb.append("Verified status: Health is ").append(m.healthStatus())
                    .append(" (score ").append(m.healthScore()).append("/100). Progress is ")
                    .append(m.overallProgress()).append("% vs ").append(m.timeElapsedPercent())
                    .append("% time elapsed (SPI=").append(m.evm().spi()).append(", CPI=").append(m.evm().cpi())
                    .append("). Reasons: ").append(String.join("; ", m.healthReasons())).append(". ");
        }
        sb.append("Advisory forecast: ").append(predictions.get(0));
        return new AiResponse(sb.toString(), "OFFLINE_FALLBACK", "skillbridge-grounded-v1", true, true,
                List.of("GROUNDED_TOOLS"), 0L, Instant.now());
    }

    private String buildMarkdownReport(
            String projectTitle,
            String period,
            ComputedMetrics m,
            Optional<BudgetOverviewResponse> budgetOpt,
            List<String> incompleteFeatures,
            List<String> blockedTasks,
            List<String> topRisks,
            List<String> openIssues,
            List<String> predictions,
            List<String> actions
    ) {
        StringBuilder md = new StringBuilder();
        md.append("# SkillBridge ").append(period).append(" Project Report — ").append(projectTitle).append("\n");
        md.append("*Date (UTC):* ").append(LocalDate.now(ZoneOffset.UTC)).append("\n\n");
        md.append("## Verified Project Facts\n");
        md.append("- **Health:** ").append(m.healthStatus()).append(" (").append(m.healthScore()).append("/100)\n");
        md.append("- **Overall Progress:** ").append(m.overallProgress()).append("% (Time Elapsed: ").append(m.timeElapsedPercent()).append("%)\n");
        md.append("- **Tasks:** ").append(m.tasksCompleted()).append("/").append(m.totalTasks()).append(" completed (").append(m.overdueTasks()).append(" overdue)\n");
        md.append("- **Features:** ").append(m.featuresCompleted()).append("/").append(m.totalFeatures()).append(" approved\n");
        md.append("- **Milestones:** ").append(m.milestonesCompleted()).append("/").append(m.totalMilestones()).append(" completed\n");
        md.append("- **Quality Score:** ").append(m.qualityScore()).append("/100 (").append(m.openBugs()).append(" open bugs, ").append(m.criticalBugs()).append(" critical)\n");
        md.append("- **EVM:** PV=").append(m.evm().plannedValue()).append(", EV=").append(m.evm().earnedValue())
                .append(", AC=").append(m.evm().actualCost()).append(", SV=").append(m.evm().scheduleVariance())
                .append(", CV=").append(m.evm().costVariance()).append(", SPI=").append(m.evm().spi())
                .append(", CPI=").append(m.evm().cpi()).append(", EAC=").append(m.evm().estimateAtCompletion()).append("\n");
        budgetOpt.ifPresent(b -> md.append("- **Budget:** Revised=").append(b.revisedContractAmount())
                .append(", Funded=").append(b.fundedAmount()).append(", Released=").append(b.releasedAmount())
                .append(", Unfunded=").append(b.remainingUnfundedBudget()).append("\n"));

        if (!blockedTasks.isEmpty()) {
            md.append("\n### Blocked / Overdue Tasks\n");
            blockedTasks.forEach(t -> md.append("- ").append(t).append("\n"));
        }
        if (!incompleteFeatures.isEmpty() && !"DAILY".equals(period)) {
            md.append("\n### Incomplete Features\n");
            incompleteFeatures.forEach(f -> md.append("- ").append(f).append("\n"));
        }
        if (!openIssues.isEmpty()) {
            md.append("\n### Open Issues\n");
            openIssues.forEach(i -> md.append("- ").append(i).append("\n"));
        }
        if (!topRisks.isEmpty()) {
            md.append("\n### Active Risks\n");
            topRisks.forEach(r -> md.append("- ").append(r).append("\n"));
        }

        md.append("\n## AI Estimates & Forecasts (Advisory Only)\n");
        predictions.forEach(p -> md.append("- ").append(p).append("\n"));

        md.append("\n## Recommended Next Actions (Human Approval Required)\n");
        actions.forEach(a -> md.append("- ").append(a).append("\n"));
        return md.toString();
    }
}
