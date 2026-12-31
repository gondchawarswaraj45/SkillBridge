package com.skillbridge.integration.ai;

import com.skillbridge.entity.ProjectReport;
import com.skillbridge.integration.ai.AiToolsDtos.AiMeta;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class ProjectAiDtos {

    private ProjectAiDtos() {}

    public record MonitoringAiQueryRequest(
            @NotBlank @Size(max = 2000) String question
    ) {}

    public record GenerateReportRequest(
            @NotBlank String reportPeriod
    ) {}

    public record MonitoringAiResponse(
            Long projectId,
            String question,
            String answer,
            List<String> verifiedFacts,
            List<String> predictions,
            List<String> recommendedActions,
            List<String> toolsInvoked,
            boolean isPrediction,
            AiMeta meta
    ) {}

    public record ProjectReportDto(
            Long id,
            Long projectId,
            String reportPeriod,
            String reportMarkdown,
            String generatedBy,
            Instant generatedAt
    ) {
        public static ProjectReportDto from(ProjectReport r) {
            return new ProjectReportDto(
                    r.getId(),
                    r.getProject().getId(),
                    r.getReportPeriod(),
                    r.getReportMarkdown(),
                    r.getGeneratedBy(),
                    r.getGeneratedAt()
            );
        }
    }
}
