package com.skillbridge.monitoring;

import com.skillbridge.entity.ProjectBug;
import com.skillbridge.entity.ProjectTestCase;
import com.skillbridge.entity.ProjectTestResult;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class QualityDtos {
    private QualityDtos() {}

    public record CreateTestCaseRequest(
            @NotBlank @Size(max = 30) String testCaseCode,
            @NotBlank @Size(max = 180) String title,
            @NotBlank String testType,
            String description,
            String preconditions,
            String steps,
            String expectedResult,
            Long featureId,
            String relatedFeature
    ) {}

    public record RecordTestResultRequest(
            @NotBlank String status,
            String actualResult
    ) {}

    public record CreateBugRequest(
            @NotBlank @Size(max = 180) String title,
            @NotBlank String description,
            @NotBlank String severity,
            @NotBlank String priority,
            Long featureId,
            String relatedFeature,
            String screenshotName,
            String assignedPerson,
            LocalDate resolutionDeadline
    ) {}

    public record UpdateBugStatusRequest(
            @NotBlank String status,
            String resolutionNotes
    ) {}

    public record TestResultDto(Long id, String status, String actualResult, String testerName, Instant executedAt) {
        public static TestResultDto from(ProjectTestResult r) {
            return new TestResultDto(r.getId(), r.getStatus(), r.getActualResult(), r.getTesterName(), r.getExecutedAt());
        }
    }

    public record TestCaseResponse(
            Long id, String testCaseCode, String title, String testType, String description,
            String preconditions, String steps, String expectedResult, String relatedFeature,
            String latestStatus, TestResultDto latestResult
    ) {
        public static TestCaseResponse from(ProjectTestCase tc, ProjectTestResult latest) {
            return new TestCaseResponse(
                    tc.getId(), tc.getTestCaseCode(), tc.getTitle(), tc.getTestType(),
                    tc.getDescription(), tc.getPreconditions(), tc.getSteps(), tc.getExpectedResult(),
                    tc.getRelatedFeature(), latest != null ? latest.getStatus() : "NOT_EXECUTED",
                    latest != null ? TestResultDto.from(latest) : null
            );
        }
    }

    public record BugResponse(
            Long id, String title, String description, String severity, String priority,
            String relatedFeature, String screenshotName, String assignedPerson,
            String reportedBy, LocalDate reportedDate, LocalDate resolutionDeadline,
            String resolutionNotes, String status
    ) {
        public static BugResponse from(ProjectBug b) {
            return new BugResponse(
                    b.getId(), b.getTitle(), b.getDescription(), b.getSeverity(), b.getPriority(),
                    b.getRelatedFeature(), b.getScreenshotName(), b.getAssignedPerson(),
                    b.getReportedBy(), b.getReportedDate(), b.getResolutionDeadline(),
                    b.getResolutionNotes(), b.getStatus()
            );
        }
    }

    public record QualityOverviewResponse(
            Long projectId,
            int totalTestCases,
            int passedTests,
            int failedTests,
            int pendingTests,
            int openBugs,
            int criticalBugs,
            int resolvedBugs,
            int reopenedBugs,
            int testPassPercentage,
            int bugResolutionRate,
            int qualityScore,
            List<TestCaseResponse> testCases,
            List<BugResponse> bugs
    ) {}
}
