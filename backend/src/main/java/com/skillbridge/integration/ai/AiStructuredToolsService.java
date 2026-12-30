package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiModels.AiRequest;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import com.skillbridge.integration.ai.AiToolsDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiStructuredToolsService {

    private static final List<String> TECH_KEYWORDS = List.of(
            "java", "spring boot", "react", "typescript", "react native", "expo",
            "mysql", "sql", "docker", "rest", "jwt", "aws", "python", "git", "ci/cd", "testing", "tailwind"
    );

    private static final Map<String, Integer> SCAM_SIGNALS = createScamSignals();

    private final AiRouterService routerService;
    private final ObjectMapper objectMapper;

    public ResumeAnalysisResult analyzeResume(CustomUserPrincipal user, ResumeAnalyzeRequest req) {
        String role = (req.targetRole() == null || req.targetRole().isBlank()) ? "Full-Stack Developer" : req.targetRole().trim();
        AiRequest aiReq = buildRequest(user, "RESUME_ANALYZE",
                "Return strictly valid JSON with fields: atsScore (int), detectedSkills (string[]), missingSkills (string[]), strengths (string[]), improvements (string[]), summary (string).",
                "Target Role: " + role + "\nResume:\n" + req.resumeText());

        AiResponse res = routerService.execute(aiReq, sanitized -> offlineResume(sanitized.userPrompt(), role));
        return parseOrFallback(res, ResumeAnalysisResult.class,
                () -> offlineResumeResult(req.resumeText(), role, toMeta(res)),
                parsed -> new ResumeAnalysisResult(parsed.atsScore(), parsed.detectedSkills(), parsed.missingSkills(),
                        parsed.strengths(), parsed.improvements(), parsed.summary(), toMeta(res)));
    }

    public ProjectScopeResult generateScope(CustomUserPrincipal user, ProjectScopeRequest req) {
        int days = req.targetTimelineDays() != null && req.targetTimelineDays() > 0 ? req.targetTimelineDays() : 42;
        AiRequest aiReq = buildRequest(user, "PROJECT_SCOPE",
                "Return strictly valid JSON matching ProjectScopeResult (refinedTitle, coreModules, suggestedMilestones, recommendedSkills, estimatedWeeks, keyRisks).",
                "Project Idea:\n" + req.ideaDescription() + "\nTarget Days: " + days);

        AiResponse res = routerService.execute(aiReq, sanitized -> offlineJson(
                "PROJECT_SCOPE", offlineScopeObject(sanitized.userPrompt(), days)));
        return parseOrFallback(res, ProjectScopeResult.class,
                () -> attachMeta(offlineScopeObject(req.ideaDescription(), days), toMeta(res)),
                parsed -> attachMeta(parsed, toMeta(res)));
    }

    public ProposalDraftResult draftProposal(CustomUserPrincipal user, ProposalDraftRequest req) {
        List<String> skills = req.freelancerSkills() != null ? req.freelancerSkills() : List.of();
        BigDecimal budget = req.proposedBudget() != null ? req.proposedBudget() : new BigDecimal("50000");
        int days = req.estimatedDurationDays() != null && req.estimatedDurationDays() > 0 ? req.estimatedDurationDays() : 30;
        AiRequest aiReq = buildRequest(user, "PROPOSAL_DRAFT",
                "Return strictly valid JSON matching ProposalDraftResult (coverLetter, talkingPoints, suggestedQuestions, confidenceScore).",
                "Project: " + req.projectTitle() + "\nDescription: " + req.projectDescription()
                        + "\nSkills: " + String.join(", ", skills) + "\nBudget: " + budget + "\nDays: " + days);

        AiResponse res = routerService.execute(aiReq, sanitized -> offlineJson(
                "PROPOSAL_DRAFT", offlineProposalObject(req.projectTitle(), skills, budget, days)));
        return parseOrFallback(res, ProposalDraftResult.class,
                () -> attachMeta(offlineProposalObject(req.projectTitle(), skills, budget, days), toMeta(res)),
                parsed -> attachMeta(parsed, toMeta(res)));
    }

    public BudgetEstimateResult estimateBudget(CustomUserPrincipal user, BudgetEstimateRequest req) {
        String currency = (req.currency() == null || req.currency().isBlank()) ? "INR" : req.currency().trim().toUpperCase(Locale.ROOT);
        String complexity = req.complexity() != null ? req.complexity().trim().toUpperCase(Locale.ROOT) : "MEDIUM";
        String level = req.experienceLevel() != null ? req.experienceLevel().trim().toUpperCase(Locale.ROOT) : "INTERMEDIATE";

        AiRequest aiReq = buildRequest(user, "BUDGET_ESTIMATE",
                "Return strictly valid JSON matching BudgetEstimateResult (currency, lowEstimate, recommendedEstimate, highEstimate, estimatedWeeks, breakdown, assumptions).",
                "Project: " + req.projectTitle() + "\nComplexity: " + complexity + "\nLevel: " + level
                        + "\nCurrency: " + currency + "\nScope: " + req.scopeDescription());

        AiResponse res = routerService.execute(aiReq, sanitized -> offlineJson(
                "BUDGET_ESTIMATE", offlineBudgetObject(complexity, level, currency)));
        return parseOrFallback(res, BudgetEstimateResult.class,
                () -> attachMeta(offlineBudgetObject(complexity, level, currency), toMeta(res)),
                parsed -> attachMeta(parsed, toMeta(res)));
    }

    public CareerRoadmapResult generateCareerRoadmap(CustomUserPrincipal user, CareerRoadmapRequest req) {
        List<String> current = req.currentSkills() != null ? req.currentSkills() : List.of();
        int weeklyHours = req.weeklyHours() != null && req.weeklyHours() > 0 ? req.weeklyHours() : 10;

        AiRequest aiReq = buildRequest(user, "CAREER_ROADMAP",
                "Return strictly valid JSON matching CareerRoadmapResult (skillGaps, phases, recommendedCertifications, nextAction).",
                "Current Role: " + req.currentRole() + "\nGoal Role: " + req.goalRole()
                        + "\nSkills: " + String.join(", ", current) + "\nWeekly Hours: " + weeklyHours);

        AiResponse res = routerService.execute(aiReq, sanitized -> offlineJson(
                "CAREER_ROADMAP", offlineCareerObject(req.goalRole(), current, weeklyHours)));
        return parseOrFallback(res, CareerRoadmapResult.class,
                () -> attachMeta(offlineCareerObject(req.goalRole(), current, weeklyHours), toMeta(res)),
                parsed -> attachMeta(parsed, toMeta(res)));
    }

    public ScamCheckResult checkScamRisk(CustomUserPrincipal user, ScamCheckRequest req) {
        String source = (req.sourceType() == null || req.sourceType().isBlank()) ? "MESSAGE" : req.sourceType().trim().toUpperCase(Locale.ROOT);
        AiRequest aiReq = buildRequest(user, "SCAM_CHECK",
                "Return strictly valid JSON matching ScamCheckResult (riskScore, severity, flaggedSignals, recommendation, safeToProceed).",
                "Source: " + source + "\nContent:\n" + req.textContent());

        AiResponse res = routerService.execute(aiReq, sanitized -> offlineJson(
                "SCAM_CHECK", offlineScamObject(sanitized.userPrompt())));
        return parseOrFallback(res, ScamCheckResult.class,
                () -> attachMeta(offlineScamObject(req.textContent()), toMeta(res)),
                parsed -> attachMeta(parsed, toMeta(res)));
    }

    private AiRequest buildRequest(CustomUserPrincipal user, String feature, String sysPrompt, String userPrompt) {
        return new AiRequest(
                feature, sysPrompt, userPrompt,
                user.getId(), user.getFullName(), user.getRole().name(), Map.of()
        );
    }

    private AiMeta toMeta(AiResponse res) {
        return new AiMeta(res.provider(), res.model(), res.fallbackUsed(), res.prediction(), res.advisorNotes(), res.latencyMs());
    }

    private AiResponse offlineJson(String feature, Object payload) {
        String json;
        try {
            json = objectMapper.writeValueAsString(payload);
        } catch (Exception ex) {
            json = "{}";
        }
        return new AiResponse(json, "OFFLINE_FALLBACK", "skillbridge-deterministic-v1", true, true,
                List.of("OFFLINE_STRUCTURED:" + feature), 0L, Instant.now());
    }

    private <T> T parseOrFallback(
            AiResponse res,
            Class<T> type,
            java.util.function.Supplier<T> fallback,
            java.util.function.Function<T, T> withMeta
    ) {
        try {
            String cleaned = stripCodeFence(res.content());
            T parsed = objectMapper.readValue(cleaned, type);
            return parsed != null ? withMeta.apply(parsed) : fallback.get();
        } catch (Exception ex) {
            log.debug("Structured AI JSON parse fallback triggered for {}: {}", type.getSimpleName(), ex.getMessage());
            return fallback.get();
        }
    }

    private String stripCodeFence(String raw) {
        if (raw == null) return "{}";
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) trimmed = trimmed.substring(firstNewline + 1);
            if (trimmed.endsWith("```")) trimmed = trimmed.substring(0, trimmed.length() - 3);
        }
        return trimmed.trim();
    }

    // ---- Offline Deterministic Domain Generators ----

    private AiResponse offlineResume(String text, String role) {
        return offlineJson("RESUME_ANALYZE", offlineResumeResult(text, role, null));
    }

    private ResumeAnalysisResult offlineResumeResult(String text, String role, AiMeta meta) {
        String lower = text.toLowerCase(Locale.ROOT);
        List<String> detected = new ArrayList<>();
        List<String> missing = new ArrayList<>();
        for (String kw : TECH_KEYWORDS) {
            if (lower.contains(kw)) detected.add(kw);
            else if (missing.size() < 5) missing.add(kw);
        }
        int sectionHits = 0;
        for (String sec : List.of("experience", "project", "education", "skill")) {
            if (lower.contains(sec)) sectionHits++;
        }
        boolean hasNumbers = text.matches("(?s).*\\d+%.*") || text.matches("(?s).*\\b\\d{2,}\\b.*");
        int score = Math.min(98, 40 + (detected.size() * 4) + (sectionHits * 6) + (hasNumbers ? 8 : 0));

        List<String> strengths = new ArrayList<>();
        if (!detected.isEmpty()) strengths.add("Strong keyword alignment across " + detected.size() + " core skill(s).");
        if (sectionHits >= 3) strengths.add("Clear ATS-readable section structure.");
        if (hasNumbers) strengths.add("Includes measurable/quantifiable achievements.");
        if (strengths.isEmpty()) strengths.add("Baseline content ready for targeted refinement.");

        List<String> improvements = new ArrayList<>();
        if (!missing.isEmpty()) improvements.add("Consider adding relevant skills if applicable: " + String.join(", ", missing) + ".");
        if (!hasNumbers) improvements.add("Quantify outcomes (e.g., latency reduction %, user count, delivery time).");
        if (sectionHits < 4) improvements.add("Include dedicated Experience, Projects, Skills, and Education sections.");

        return new ResumeAnalysisResult(score, detected, missing, strengths, improvements,
                "Deterministic ATS estimate for " + role + " (" + score + "/100).", meta);
    }

    private ProjectScopeResult offlineScopeObject(String idea, int totalDays) {
        int weeks = Math.max(2, (int) Math.ceil(totalDays / 7.0));
        int d1 = Math.max(3, (int) Math.round(totalDays * 0.25));
        int d2 = Math.max(5, (int) Math.round(totalDays * 0.50));
        int d3 = Math.max(3, totalDays - d1 - d2);
        String snippet = idea.length() > 60 ? idea.substring(0, 60).trim() + "..." : idea.trim();

        return new ProjectScopeResult(
                "Delivery Plan: " + snippet,
                List.of("Authentication & RBAC", "Core Domain APIs", "Web/Mobile UI Integration", "QA & Deployment"),
                List.of(
                        new SuggestedMilestone("Discovery, Architecture & UI Blueprint", 25, d1, "ERD, API spec, wireframes"),
                        new SuggestedMilestone("Core Development & Integrations", 50, d2, "Working backend + frontend features"),
                        new SuggestedMilestone("Testing, Security Review & Launch", 25, d3, "Test report, deployment, handoff docs")
                ),
                List.of("Java", "Spring Boot", "React", "TypeScript", "MySQL", "REST APIs"),
                weeks,
                List.of("Scope creep without formal change requests", "Third-party API credential delays", "Insufficient QA buffer"),
                null
        );
    }

    private ProposalDraftResult offlineProposalObject(String title, List<String> skills, BigDecimal budget, int days) {
        String skillText = skills.isEmpty() ? "full-stack engineering" : String.join(", ", skills);
        String letter = "Hello,\n\nI would be glad to deliver \"" + title + "\" within " + days + " day(s) for "
                + budget.setScale(0, RoundingMode.HALF_UP) + ". My experience with " + skillText
                + " aligns directly with your requirements. I recommend establishing clear milestones, baseline scope, "
                + "and regular progress demos inside SkillBridge so delivery stays fully transparent.\n\nBest regards,";
        return new ProposalDraftResult(
                letter,
                List.of("Highlight direct experience in " + skillText, "Commit to milestone-based escrow checkpoints", "Share automated testing & QA approach"),
                List.of("Are API credentials or design assets ready on day 1?", "Which milestone carries the highest launch priority?"),
                skills.isEmpty() ? 72 : Math.min(94, 72 + skills.size() * 4),
                null
        );
    }

    private BudgetEstimateResult offlineBudgetObject(String complexity, String level, String currency) {
        BigDecimal base = switch (complexity) {
            case "LOW" -> new BigDecimal("25000");
            case "HIGH" -> new BigDecimal("120000");
            case "ENTERPRISE" -> new BigDecimal("250000");
            default -> new BigDecimal("60000");
        };
        BigDecimal levelMult = switch (level) {
            case "ENTRY" -> new BigDecimal("0.75");
            case "EXPERT" -> new BigDecimal("1.35");
            default -> BigDecimal.ONE;
        };
        BigDecimal recommended = base.multiply(levelMult).setScale(2, RoundingMode.HALF_UP);
        BigDecimal low = recommended.multiply(new BigDecimal("0.80")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal high = recommended.multiply(new BigDecimal("1.30")).setScale(2, RoundingMode.HALF_UP);
        int weeks = switch (complexity) {
            case "LOW" -> 2;
            case "HIGH" -> 8;
            case "ENTERPRISE" -> 14;
            default -> 5;
        };
        return new BudgetEstimateResult(
                currency, low, recommended, high, weeks,
                List.of(
                        new BudgetPhaseBreakdown("Design & Architecture", 20, pct(recommended, 20)),
                        new BudgetPhaseBreakdown("Core Engineering", 50, pct(recommended, 50)),
                        new BudgetPhaseBreakdown("QA & Security Testing", 20, pct(recommended, 20)),
                        new BudgetPhaseBreakdown("Deployment & Handoff", 10, pct(recommended, 10))
                ),
                List.of("Estimate excludes paid third-party cloud/SaaS fees", "Assumes finalized scope before kick-off"),
                null
        );
    }

    private CareerRoadmapResult offlineCareerObject(String goalRole, List<String> current, int weeklyHours) {
        Set<String> have = new HashSet<>();
        current.forEach(s -> have.add(s.toLowerCase(Locale.ROOT).trim()));
        List<String> targetStack = List.of("Spring Boot", "TypeScript", "Docker", "System Design", "Cloud Deployment", "Automated Testing");
        List<String> gaps = targetStack.stream().filter(s -> !have.contains(s.toLowerCase(Locale.ROOT))).toList();
        int speedFactor = weeklyHours >= 15 ? 3 : 5;
        return new CareerRoadmapResult(
                gaps.isEmpty() ? List.of("Advanced Architecture & Leadership") : gaps,
                List.of(
                        new RoadmapPhase("Phase 1: Core Gap Closure", speedFactor, gaps.isEmpty() ? List.of("Observability") : gaps.subList(0, Math.min(2, gaps.size())), "Build production-ready REST microservice"),
                        new RoadmapPhase("Phase 2: Integration & Reliability", speedFactor, List.of("CI/CD", "Security hardening", "Load testing"), "Deploy containerized app with automated tests"),
                        new RoadmapPhase("Phase 3: Portfolio & Positioning", 2, List.of("Case studies", "System diagrams"), "Publish end-to-end " + goalRole + " portfolio project")
                ),
                List.of("AWS Cloud Practitioner / Solutions Architect", "Spring Certified Professional"),
                "Start Phase 1 this week by dedicating " + weeklyHours + " focused hours to your top skill gap.",
                null
        );
    }

    private ScamCheckResult offlineScamObject(String text) {
        String lower = text.toLowerCase(Locale.ROOT);
        int score = 0;
        List<String> flags = new ArrayList<>();
        for (var entry : SCAM_SIGNALS.entrySet()) {
            if (lower.contains(entry.getKey())) {
                score += entry.getValue();
                flags.add(entry.getKey());
            }
        }
        score = Math.min(100, score);
        String severity = score >= 75 ? "CRITICAL" : (score >= 45 ? "HIGH" : (score >= 20 ? "MEDIUM" : "LOW"));
        boolean safe = score < 45;
        String rec = safe
                ? "No major fraud indicators detected; keep all contracts and milestone payments inside SkillBridge Escrow."
                : "High fraud risk detected. Do NOT share credentials, OTPs, or send off-platform payments. Report this message to Admin.";
        return new ScamCheckResult(score, severity, flags, rec, safe, null);
    }

    private BigDecimal pct(BigDecimal total, int percent) {
        return total.multiply(BigDecimal.valueOf(percent)).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

    private ProjectScopeResult attachMeta(ProjectScopeResult p, AiMeta meta) {
        return new ProjectScopeResult(p.refinedTitle(), p.coreModules(), p.suggestedMilestones(),
                p.recommendedSkills(), p.estimatedWeeks(), p.keyRisks(), meta);
    }

    private ProposalDraftResult attachMeta(ProposalDraftResult p, AiMeta meta) {
        return new ProposalDraftResult(p.coverLetter(), p.talkingPoints(), p.suggestedQuestions(), p.confidenceScore(), meta);
    }

    private BudgetEstimateResult attachMeta(BudgetEstimateResult p, AiMeta meta) {
        return new BudgetEstimateResult(p.currency(), p.lowEstimate(), p.recommendedEstimate(), p.highEstimate(),
                p.estimatedWeeks(), p.breakdown(), p.assumptions(), meta);
    }

    private CareerRoadmapResult attachMeta(CareerRoadmapResult p, AiMeta meta) {
        return new CareerRoadmapResult(p.skillGaps(), p.phases(), p.recommendedCertifications(), p.nextAction(), meta);
    }

    private ScamCheckResult attachMeta(ScamCheckResult p, AiMeta meta) {
        return new ScamCheckResult(p.riskScore(), p.severity(), p.flaggedSignals(), p.recommendation(), p.safeToProceed(), meta);
    }

    private static Map<String, Integer> createScamSignals() {
        Map<String, Integer> m = new LinkedHashMap<>();
        m.put("telegram", 30);
        m.put("whatsapp", 20);
        m.put("wire transfer", 35);
        m.put("crypto wallet", 35);
        m.put("gift card", 40);
        m.put("western union", 40);
        m.put("pay outside", 35);
        m.put("security deposit", 35);
        m.put("share otp", 50);
        m.put("bank login", 50);
        m.put("advance fee", 35);
        return m;
    }
}
