package com.skillbridge.marketplace;

import com.skillbridge.entity.*;
import com.skillbridge.user.UserProfileDtos.SkillDto;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class ProjectDtos {
    private ProjectDtos() {}

    public record ProjectWriteRequest(
            @NotBlank @Size(min = 4, max = 180) String title,
            @NotBlank String description,
            Long categoryId,
            @DecimalMin("0.0") BigDecimal budgetMin,
            @DecimalMin("0.0") BigDecimal budgetMax,
            ContractModel contractModel,
            @Size(max = 10) String currency,
            @Size(max = 60) String durationLabel,
            ExperienceLevel experienceLevel,
            LocalDate expectedEndDate,
            List<Long> skillIds,
            Boolean publishImmediately
    ) {}

    public record ProjectResponse(
            Long id,
            Long clientId,
            String clientName,
            Long freelancerId,
            String freelancerName,
            Long categoryId,
            String categoryName,
            String title,
            String description,
            BigDecimal budgetMin,
            BigDecimal budgetMax,
            ContractModel contractModel,
            String currency,
            String durationLabel,
            ExperienceLevel experienceLevel,
            ProjectStatus status,
            int overallProgress,
            LocalDate startDate,
            LocalDate expectedEndDate,
            LocalDate actualEndDate,
            List<SkillDto> skills,
            Instant createdAt,
            Instant updatedAt
    ) {}
}
