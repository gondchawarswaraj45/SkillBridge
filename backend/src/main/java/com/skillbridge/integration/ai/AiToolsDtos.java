package com.skillbridge.integration.ai;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public final class AiToolsDtos {

    private AiToolsDtos() {}

    public record AiMeta(
            String provider,
            String model,
            boolean fallbackUsed,
            boolean prediction,
            List<String> advisorNotes,
            long latencyMs
    ) {}

    // 1. Resume Analyzer
    public record ResumeAnalyzeRequest(
            @NotBlank @Size(max = 7500) String resumeText,
            String targetRole
    ) {}

    public record ResumeAnalysisResult(
            int atsScore,
            List<String> detectedSkills,
            List<String> missingSkills,
            List<String> strengths,
            List<String> improvements,
            String summary,
            AiMeta meta
    ) {}

    // 2. Project Scope Generator
    public record ProjectScopeRequest(
            @NotBlank @Size(max = 4000) String ideaDescription,
            Integer targetTimelineDays,
            String currency
    ) {}

    public record SuggestedMilestone(String title, int percent, int durationDays, String deliverables) {}

    public record ProjectScopeResult(
            String refinedTitle,
            List<String> coreModules,
            List<SuggestedMilestone> suggestedMilestones,
            List<String> recommendedSkills,
            int estimatedWeeks,
            List<String> keyRisks,
            AiMeta meta
    ) {}

    // 3. Proposal Draft Assistant
    public record ProposalDraftRequest(
            @NotBlank @Size(max = 200) String projectTitle,
            @NotBlank @Size(max = 4000) String projectDescription,
            List<String> freelancerSkills,
            BigDecimal proposedBudget,
            Integer estimatedDurationDays
    ) {}

    public record ProposalDraftResult(
            String coverLetter,
            List<String> talkingPoints,
            List<String> suggestedQuestions,
            int confidenceScore,
            AiMeta meta
    ) {}

    // 4. Budget Estimator
    public record BudgetEstimateRequest(
            @NotBlank @Size(max = 200) String projectTitle,
            @NotBlank @Size(max = 4000) String scopeDescription,
            String complexity,
            String experienceLevel,
            String currency
    ) {}

    public record BudgetPhaseBreakdown(String phase, int percent, BigDecimal amount) {}

    public record BudgetEstimateResult(
            String currency,
            BigDecimal lowEstimate,
            BigDecimal recommendedEstimate,
            BigDecimal highEstimate,
            int estimatedWeeks,
            List<BudgetPhaseBreakdown> breakdown,
            List<String> assumptions,
            AiMeta meta
    ) {}

    // 5. Career Roadmap Coach
    public record CareerRoadmapRequest(
            @NotBlank @Size(max = 120) String currentRole,
            List<String> currentSkills,
            @NotBlank @Size(max = 120) String goalRole,
            Integer weeklyHours
    ) {}

    public record RoadmapPhase(String phase, int durationWeeks, List<String> topics, String milestoneProject) {}

    public record CareerRoadmapResult(
            List<String> skillGaps,
            List<RoadmapPhase> phases,
            List<String> recommendedCertifications,
            String nextAction,
            AiMeta meta
    ) {}

    // 6. Scam & Fraud Risk Checker
    public record ScamCheckRequest(
            @NotBlank @Size(max = 5000) String textContent,
            String sourceType
    ) {}

    public record ScamCheckResult(
            int riskScore,
            String severity,
            List<String> flaggedSignals,
            String recommendation,
            boolean safeToProceed,
            AiMeta meta
    ) {}
}
