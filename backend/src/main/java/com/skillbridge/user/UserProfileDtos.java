package com.skillbridge.user;

import com.skillbridge.entity.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class UserProfileDtos {
    private UserProfileDtos() {}

    public record UpdateFreelancerProfileRequest(
            @NotBlank @Size(max = 160) String professionalTitle,
            @Size(max = 240) String headline,
            String bio,
            @DecimalMin("0.0") BigDecimal hourlyRate,
            @Min(0) Integer experienceYears,
            AvailabilityStatus availability,
            @Size(max = 120) String location,
            @Size(max = 512) String resumeUrl,
            @Size(max = 255) String githubUrl,
            @Size(max = 255) String linkedinUrl,
            @Size(max = 255) String portfolioUrl,
            List<Long> skillIds
    ) {}

    public record UpdateClientProfileRequest(
            @NotBlank @Size(max = 160) String companyName,
            String companyDescription,
            @Size(max = 100) String industry,
            @Size(max = 255) String website,
            @Size(max = 50) String companySize,
            @Size(max = 120) String location,
            @Size(max = 512) String logoUrl
    ) {}

    public record PortfolioItemRequest(
            @NotBlank @Size(max = 180) String title,
            String description,
            @Size(max = 80) String category,
            @Size(max = 512) String projectUrl,
            @Size(max = 512) String githubUrl,
            @Size(max = 512) String imageUrl,
            String techStackJson
    ) {}

    public record CategoryDto(Long id, String name, String slug, String description) {
        public static CategoryDto from(Category c) {
            return new CategoryDto(c.getId(), c.getName(), c.getSlug(), c.getDescription());
        }
    }

    public record SkillDto(Long id, Long categoryId, String name) {
        public static SkillDto from(Skill s) {
            return new SkillDto(s.getId(), s.getCategory() != null ? s.getCategory().getId() : null, s.getName());
        }
    }

    public record PortfolioItemDto(
            Long id, Long freelancerId, String title, String description,
            String category, String projectUrl, String githubUrl, String imageUrl,
            String techStackJson, Instant createdAt
    ) {
        public static PortfolioItemDto from(PortfolioItem p) {
            return new PortfolioItemDto(
                    p.getId(), p.getFreelancer().getId(), p.getTitle(), p.getDescription(),
                    p.getCategory(), p.getProjectUrl(), p.getGithubUrl(), p.getImageUrl(),
                    p.getTechStackJson(), p.getCreatedAt()
            );
        }
    }

    public record FreelancerSummaryDto(
            Long userId, String fullName, String professionalTitle, String headline,
            BigDecimal hourlyRate, int experienceYears, AvailabilityStatus availability,
            String location, BigDecimal ratingAverage, int completedProjectsCount,
            boolean identityVerified, List<String> skills
    ) {}

    public record FreelancerDetailDto(
            Long userId, String fullName, String email, String professionalTitle, String headline,
            String bio, BigDecimal hourlyRate, int experienceYears, AvailabilityStatus availability,
            String location, String resumeUrl, String githubUrl, String linkedinUrl,
            String portfolioUrl, BigDecimal ratingAverage, int completedProjectsCount,
            boolean identityVerified, List<SkillDto> skills, List<PortfolioItemDto> portfolio
    ) {}

    public record ClientProfileDto(
            Long userId, String fullName, String companyName, String companyDescription,
            String industry, String website, String companySize, String location,
            String logoUrl, BigDecimal totalSpent, int projectsPostedCount
    ) {
        public static ClientProfileDto from(ClientProfile cp) {
            return new ClientProfileDto(
                    cp.getUser().getId(), cp.getUser().getFullName(), cp.getCompanyName(),
                    cp.getCompanyDescription(), cp.getIndustry(), cp.getWebsite(),
                    cp.getCompanySize(), cp.getLocation(), cp.getLogoUrl(),
                    cp.getTotalSpent(), cp.getProjectsPostedCount()
            );
        }
    }
}
