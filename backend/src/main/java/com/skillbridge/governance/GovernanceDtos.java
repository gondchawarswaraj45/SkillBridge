package com.skillbridge.governance;

import com.skillbridge.entity.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class GovernanceDtos {

    private GovernanceDtos() {}

    // Reviews
    public record CreateReviewRequest(
            @NotNull Long projectId,
            @NotNull Long reviewedUserId,
            @NotNull @Min(1) @Max(5) Integer rating,
            @Min(1) @Max(5) Integer communicationScore,
            @Min(1) @Max(5) Integer qualityScore,
            @Min(1) @Max(5) Integer timelinessScore,
            String comment
    ) {}

    public record ModerateReviewRequest(@NotBlank String moderatedStatus) {}

    public record ReviewDto(
            Long id, Long projectId, Long reviewerId, String reviewerName,
            Long reviewedUserId, String reviewedUserName, int rating,
            Integer communicationScore, Integer qualityScore, Integer timelinessScore,
            String comment, String moderatedStatus, Instant createdAt
    ) {
        public static ReviewDto from(Review r) {
            return new ReviewDto(
                    r.getId(), r.getProject().getId(),
                    r.getReviewer().getId(), r.getReviewer().getFullName(),
                    r.getReviewedUser().getId(), r.getReviewedUser().getFullName(),
                    r.getRating(), r.getCommunicationScore(), r.getQualityScore(),
                    r.getTimelinessScore(), r.getComment(), r.getModeratedStatus(), r.getCreatedAt()
            );
        }
    }

    // Disputes
    public record OpenDisputeRequest(
            @NotNull Long projectId,
            @NotNull Long contractId,
            @NotBlank @Size(max = 180) String reason,
            @NotBlank String description,
            List<String> evidenceUrls
    ) {}

    public record ResolveDisputeRequest(
            @NotBlank String decision,
            @NotBlank String status,
            @NotBlank String resolutionNotes
    ) {}

    public record DisputeDto(
            Long id, Long projectId, Long contractId, Long openedByUserId, String openedByName,
            Long assignedAdminId, String reason, String description, String evidenceJson,
            String resolutionNotes, String decision, String status, Instant createdAt, Instant resolvedAt
    ) {
        public static DisputeDto from(Dispute d) {
            return new DisputeDto(
                    d.getId(), d.getProject().getId(), d.getContract().getId(),
                    d.getOpenedByUser().getId(), d.getOpenedByUser().getFullName(),
                    d.getAssignedAdmin() != null ? d.getAssignedAdmin().getId() : null,
                    d.getReason(), d.getDescription(), d.getEvidenceJson(),
                    d.getResolutionNotes(), d.getDecision(), d.getStatus(), d.getCreatedAt(), d.getResolvedAt()
            );
        }
    }

    // Scam Reports
    public record CreateScamReportRequest(
            Long targetUserId,
            Long projectId,
            @NotBlank @Size(max = 80) String category,
            @NotBlank String evidenceText
    ) {}

    public record UpdateScamReportRequest(
            @NotBlank String status,
            String resolutionNotes
    ) {}

    public record ScamReportDto(
            Long id, Long reporterId, String reporterName, Long targetUserId, Long projectId,
            String category, String severity, int aiRiskScore, String evidenceText,
            String resolutionNotes, String status, Instant createdAt
    ) {
        public static ScamReportDto from(ScamReport s) {
            return new ScamReportDto(
                    s.getId(), s.getReporter().getId(), s.getReporter().getFullName(),
                    s.getTargetUser() != null ? s.getTargetUser().getId() : null,
                    s.getProject() != null ? s.getProject().getId() : null,
                    s.getCategory(), s.getSeverity(), s.getAiRiskScore(),
                    s.getEvidenceText(), s.getResolutionNotes(), s.getStatus(), s.getCreatedAt()
            );
        }
    }

    // Support Tickets
    public record CreateTicketRequest(
            @NotBlank @Size(max = 180) String subject,
            @NotBlank @Size(max = 80) String category,
            String priority,
            @NotBlank String description
    ) {}

    public record UpdateTicketStatusRequest(@NotBlank String status) {}

    public record SupportTicketDto(
            Long id, Long userId, String userName, Long assignedAdminId,
            String subject, String category, String priority, String description,
            String status, Instant createdAt, Instant updatedAt
    ) {
        public static SupportTicketDto from(SupportTicket t) {
            return new SupportTicketDto(
                    t.getId(), t.getUser().getId(), t.getUser().getFullName(),
                    t.getAssignedAdmin() != null ? t.getAssignedAdmin().getId() : null,
                    t.getSubject(), t.getCategory(), t.getPriority(), t.getDescription(),
                    t.getStatus(), t.getCreatedAt(), t.getUpdatedAt()
            );
        }
    }

    // Admin Users, Audit & Analytics
    public record UpdateUserStatusRequest(@NotBlank String accountStatus) {}

    public record AdminUserSummaryDto(
            Long id, String fullName, String email, String role, String accountStatus,
            boolean emailVerified, Instant createdAt
    ) {
        public static AdminUserSummaryDto from(User u) {
            return new AdminUserSummaryDto(
                    u.getId(), u.getFullName(), u.getEmail(), u.getRole().name(),
                    u.getAccountStatus().name(), u.isEmailVerified(), u.getCreatedAt()
            );
        }
    }

    public record AdminProjectSummaryDto(
            Long id, String title, String status, int overallProgress,
            Long clientId, String clientName, Long freelancerId, String freelancerName,
            BigDecimal budgetMax, Instant createdAt
    ) {
        public static AdminProjectSummaryDto from(Project p) {
            return new AdminProjectSummaryDto(
                    p.getId(), p.getTitle(), p.getStatus().name(), p.getOverallProgress(),
                    p.getClient() != null ? p.getClient().getId() : null,
                    p.getClient() != null ? p.getClient().getFullName() : null,
                    p.getFreelancer() != null ? p.getFreelancer().getId() : null,
                    p.getFreelancer() != null ? p.getFreelancer().getFullName() : null,
                    p.getBudgetMax(), p.getCreatedAt()
            );
        }
    }

    public record AuditLogDto(
            Long id, Long actorId, String actorName, String actorRole,
            String action, String targetEntity, String details, Instant createdAt
    ) {
        public static AuditLogDto from(AuditLog a) {
            return new AuditLogDto(
                    a.getId(), a.getActorId(), a.getActorName(), a.getActorRole(),
                    a.getAction(), a.getTargetEntity(), a.getDetails(), a.getCreatedAt()
            );
        }
    }

    public record AdminAnalyticsResponse(
            long totalUsers,
            long clients,
            long freelancers,
            long admins,
            long openProjects,
            long activeProjects,
            long completedProjects,
            long totalContracts,
            BigDecimal totalEscrowFunded,
            BigDecimal totalEscrowReleased,
            long openDisputes,
            long openScamReports,
            long openSupportTickets,
            long pendingWithdrawals,
            long aiQueriesCount
    ) {}
}
