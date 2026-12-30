package com.skillbridge.monitoring;

import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.monitoring.QualityDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class QualityService {

    private static final Set<String> TEST_TYPES = Set.of(
            "FUNCTIONAL", "UI", "PERFORMANCE", "SECURITY", "COMPATIBILITY", "INTEGRATION", "REGRESSION", "UAT"
    );
    private static final Set<String> TEST_STATUSES = Set.of(
            "NOT_EXECUTED", "PASSED", "FAILED", "BLOCKED", "RETEST_REQUIRED"
    );
    private static final Set<String> BUG_SEVERITIES = Set.of("CRITICAL", "HIGH", "MEDIUM", "LOW");
    private static final Set<String> BUG_STATUSES = Set.of(
            "OPEN", "ASSIGNED", "IN_PROGRESS", "FIXED", "TESTING", "CLOSED", "REOPENED"
    );

    private final ProjectTestCaseRepository testCaseRepo;
    private final ProjectTestResultRepository testResultRepo;
    private final ProjectBugRepository bugRepo;
    private final ProjectRepository projectRepo;
    private final ProjectFeatureRepository featureRepo;
    private final UserRepository userRepo;

    @Transactional(readOnly = true)
    public QualityOverviewResponse getOverview(Long projectId) {
        List<ProjectTestCase> tcs = testCaseRepo.findByProjectIdOrderByCreatedAtAsc(projectId);
        List<TestCaseResponse> tcResponses = tcs.stream()
                .map(tc -> TestCaseResponse.from(tc, testResultRepo.findTopByTestCaseIdOrderByExecutedAtDesc(tc.getId()).orElse(null)))
                .toList();

        int passed = (int) tcResponses.stream().filter(t -> "PASSED".equals(t.latestStatus())).count();
        int failed = (int) tcResponses.stream().filter(t -> "FAILED".equals(t.latestStatus())).count();
        int pending = tcResponses.size() - passed - failed;

        List<ProjectBug> bugs = bugRepo.findByProjectIdOrderByReportedDateDescIdDesc(projectId);
        int resolved = (int) bugs.stream().filter(b -> "CLOSED".equals(b.getStatus()) || "FIXED".equals(b.getStatus())).count();
        int reopened = (int) bugs.stream().filter(b -> "REOPENED".equals(b.getStatus())).count();
        int open = bugs.size() - resolved;
        int critical = (int) bugs.stream().filter(b -> "CRITICAL".equals(b.getSeverity()) && !"CLOSED".equals(b.getStatus())).count();

        int executed = passed + failed;
        int passPct = executed == 0 ? 100 : Math.round((passed * 100f) / executed);
        int resRate = bugs.isEmpty() ? 100 : Math.round((resolved * 100f) / bugs.size());
        int qualityScore = Math.max(0, Math.min(100, Math.round(passPct * 0.6f + resRate * 0.4f) - (critical * 10)));

        return new QualityOverviewResponse(
                projectId, tcResponses.size(), passed, failed, pending,
                open, critical, resolved, reopened, passPct, resRate, qualityScore,
                tcResponses, bugs.stream().map(BugResponse::from).toList()
        );
    }

    @Transactional
    public TestCaseResponse createTestCase(Long projectId, CreateTestCaseRequest req) {
        String type = req.testType().trim().toUpperCase();
        if (!TEST_TYPES.contains(type)) {
            throw new BadRequestException("Unsupported test type: " + type);
        }
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        ProjectFeature feature = req.featureId() != null ? featureRepo.findById(req.featureId()).orElse(null) : null;

        ProjectTestCase saved = testCaseRepo.save(ProjectTestCase.builder()
                .project(project)
                .feature(feature)
                .testCaseCode(req.testCaseCode().trim().toUpperCase())
                .title(req.title().trim())
                .testType(type)
                .description(req.description())
                .preconditions(req.preconditions())
                .steps(req.steps())
                .expectedResult(req.expectedResult())
                .relatedFeature(req.relatedFeature())
                .build());
        return TestCaseResponse.from(saved, null);
    }

    @Transactional
    public TestResultDto recordTestResult(Long projectId, Long testCaseId, CustomUserPrincipal principal, RecordTestResultRequest req) {
        String status = req.status().trim().toUpperCase();
        if (!TEST_STATUSES.contains(status)) {
            throw new BadRequestException("Unsupported test result status: " + status);
        }
        ProjectTestCase tc = testCaseRepo.findById(testCaseId)
                .orElseThrow(() -> new ResourceNotFoundException("Test case not found: " + testCaseId));
        if (!tc.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Test case does not belong to project " + projectId);
        }
        User tester = userRepo.findById(principal.getId()).orElse(null);
        ProjectTestResult saved = testResultRepo.save(ProjectTestResult.builder()
                .testCase(tc)
                .testerUser(tester)
                .testerName(principal.getFullName())
                .status(status)
                .actualResult(req.actualResult())
                .build());
        return TestResultDto.from(saved);
    }

    @Transactional
    public BugResponse reportBug(Long projectId, CustomUserPrincipal principal, CreateBugRequest req) {
        String sev = req.severity().trim().toUpperCase();
        if (!BUG_SEVERITIES.contains(sev)) {
            throw new BadRequestException("Unsupported bug severity: " + sev);
        }
        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        ProjectFeature feature = req.featureId() != null ? featureRepo.findById(req.featureId()).orElse(null) : null;
        User reporter = userRepo.findById(principal.getId()).orElse(null);

        ProjectBug saved = bugRepo.save(ProjectBug.builder()
                .project(project)
                .feature(feature)
                .reportedByUser(reporter)
                .reportedBy(principal.getFullName())
                .reportedDate(LocalDate.now())
                .title(req.title().trim())
                .description(req.description().trim())
                .severity(sev)
                .priority(req.priority().trim().toUpperCase())
                .relatedFeature(req.relatedFeature())
                .screenshotName(req.screenshotName())
                .assignedPerson(req.assignedPerson())
                .resolutionDeadline(req.resolutionDeadline())
                .status("OPEN")
                .build());
        return BugResponse.from(saved);
    }

    @Transactional
    public BugResponse updateBugStatus(Long projectId, Long bugId, UpdateBugStatusRequest req) {
        String next = req.status().trim().toUpperCase();
        if (!BUG_STATUSES.contains(next)) {
            throw new BadRequestException("Unsupported bug status: " + next);
        }
        ProjectBug bug = bugRepo.findById(bugId)
                .orElseThrow(() -> new ResourceNotFoundException("Bug not found: " + bugId));
        if (!bug.getProject().getId().equals(projectId)) {
            throw new BadRequestException("Bug does not belong to project " + projectId);
        }
        bug.setStatus(next);
        if (req.resolutionNotes() != null) bug.setResolutionNotes(req.resolutionNotes());
        return BugResponse.from(bugRepo.save(bug));
    }
}
