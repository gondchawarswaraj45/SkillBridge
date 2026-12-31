package com.skillbridge.governance;

import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.governance.GovernanceDtos.*;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class GovernanceService {

    private static final Set<String> REVIEW_STATUSES = Set.of("PUBLISHED", "FLAGGED", "HIDDEN");
    private static final Set<String> DISPUTE_DECISIONS = Set.of("PENDING", "FAVOR_CLIENT", "FAVOR_FREELANCER", "SPLIT_SETTLEMENT");
    private static final Set<String> DISPUTE_STATUSES = Set.of("OPEN", "UNDER_REVIEW", "RESOLVED", "CLOSED");
    private static final Set<String> SCAM_STATUSES = Set.of("OPEN", "INVESTIGATING", "ACTION_TAKEN", "DISMISSED");
    private static final Set<String> TICKET_PRIORITIES = Set.of("LOW", "MEDIUM", "HIGH", "URGENT");
    private static final Set<String> TICKET_STATUSES = Set.of("OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED");
    private static final List<String> SCAM_TERMS = List.of(
            "telegram", "whatsapp", "wire transfer", "gift card", "share otp", "security deposit", "crypto wallet", "pay outside"
    );

    private final ReviewRepository reviewRepo;
    private final DisputeRepository disputeRepo;
    private final ScamReportRepository scamRepo;
    private final SupportTicketRepository ticketRepo;
    private final UserRepository userRepo;
    private final ProjectRepository projectRepo;
    private final ContractRepository contractRepo;
    private final FreelancerProfileRepository freelancerProfileRepo;
    private final WithdrawalRequestRepository withdrawalRepo;
    private final AuditLogRepository auditLogRepo;
    private final AuditLogService auditLogService;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    // ---- Reviews ----

    @Transactional
    public ReviewDto createReview(CustomUserPrincipal principal, CreateReviewRequest req) {
        if (principal.getId().equals(req.reviewedUserId())) {
            throw new BadRequestException("Users cannot review themselves");
        }
        Project project = projectRepo.findById(req.projectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + req.projectId()));
        boolean isParticipant = (project.getClient() != null && project.getClient().getId().equals(principal.getId()))
                || (project.getFreelancer() != null && project.getFreelancer().getId().equals(principal.getId()));
        if (!isParticipant) {
            throw new ForbiddenException("Only project participants can submit project reviews");
        }
        if (reviewRepo.existsByProjectIdAndReviewerIdAndReviewedUserId(
                req.projectId(), principal.getId(), req.reviewedUserId())) {
            throw new ConflictException("You have already reviewed this user on project " + req.projectId());
        }
        User reviewer = userRepo.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found"));
        User target = userRepo.findById(req.reviewedUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Reviewed user not found: " + req.reviewedUserId()));

        Review saved = reviewRepo.save(Review.builder()
                .project(project)
                .reviewer(reviewer)
                .reviewedUser(target)
                .rating(req.rating())
                .communicationScore(req.communicationScore() != null ? req.communicationScore() : 5)
                .qualityScore(req.qualityScore() != null ? req.qualityScore() : 5)
                .timelinessScore(req.timelinessScore() != null ? req.timelinessScore() : 5)
                .comment(req.comment())
                .moderatedStatus("PUBLISHED")
                .build());

        recomputeFreelancerRating(target.getId());
        return ReviewDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> listPublishedReviewsForUser(Long userId) {
        return reviewRepo.findByReviewedUserIdAndModeratedStatusOrderByCreatedAtDescIdDesc(userId, "PUBLISHED")
                .stream().map(ReviewDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> listAllReviews() {
        return reviewRepo.findAllByOrderByCreatedAtDescIdDesc().stream().map(ReviewDto::from).toList();
    }

    @Transactional
    public ReviewDto moderateReview(Long reviewId, CustomUserPrincipal admin, ModerateReviewRequest req) {
        String status = req.moderatedStatus().trim().toUpperCase(Locale.ROOT);
        if (!REVIEW_STATUSES.contains(status)) {
            throw new BadRequestException("Invalid moderatedStatus: " + status);
        }
        Review r = reviewRepo.findById(reviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found: " + reviewId));
        r.setModeratedStatus(status);
        Review saved = reviewRepo.save(r);
        recomputeFreelancerRating(r.getReviewedUser().getId());
        auditLogService.record(admin.getId(), admin.getFullName(), admin.getRole().name(),
                "REVIEW_MODERATED", "Review:" + reviewId, "status=" + status, null);
        return ReviewDto.from(saved);
    }

    // ---- Disputes ----

    @Transactional
    public DisputeDto openDispute(CustomUserPrincipal principal, OpenDisputeRequest req) {
        Contract contract = contractRepo.findById(req.contractId())
                .orElseThrow(() -> new ResourceNotFoundException("Contract not found: " + req.contractId()));
        if (!contract.getProject().getId().equals(req.projectId())) {
            throw new BadRequestException("Contract does not belong to project " + req.projectId());
        }
        boolean isParty = contract.getClient().getId().equals(principal.getId())
                || contract.getFreelancer().getId().equals(principal.getId());
        if (!isParty) {
            throw new ForbiddenException("Only contract parties can open a dispute");
        }
        User opener = userRepo.findById(principal.getId()).orElseThrow();
        String evidenceJson = "[]";
        try {
            if (req.evidenceUrls() != null) evidenceJson = objectMapper.writeValueAsString(req.evidenceUrls());
        } catch (Exception ignored) {}

        Dispute saved = disputeRepo.save(Dispute.builder()
                .project(contract.getProject())
                .contract(contract)
                .openedByUser(opener)
                .reason(req.reason().trim())
                .description(req.description().trim())
                .evidenceJson(evidenceJson)
                .decision("PENDING")
                .status("OPEN")
                .build());

        contract.setStatus(ContractStatus.DISPUTED);
        contractRepo.save(contract);

        auditLogService.record(principal.getId(), principal.getFullName(), principal.getRole().name(),
                "DISPUTE_OPENED", "Dispute:" + saved.getId(), "contract=" + contract.getId() + ", reason=" + saved.getReason(), null);
        return DisputeDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<DisputeDto> listMyDisputes(Long userId) {
        return disputeRepo.findByOpenedByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
                .map(DisputeDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<DisputeDto> listAllDisputes() {
        return disputeRepo.findAllByOrderByCreatedAtDescIdDesc().stream().map(DisputeDto::from).toList();
    }

    @Transactional
    public DisputeDto resolveDispute(Long disputeId, CustomUserPrincipal admin, ResolveDisputeRequest req) {
        String decision = req.decision().trim().toUpperCase(Locale.ROOT);
        String status = req.status().trim().toUpperCase(Locale.ROOT);
        if (!DISPUTE_DECISIONS.contains(decision)) {
            throw new BadRequestException("Unsupported dispute decision: " + decision);
        }
        if (!DISPUTE_STATUSES.contains(status)) {
            throw new BadRequestException("Unsupported dispute status: " + status);
        }
        Dispute d = disputeRepo.findById(disputeId)
                .orElseThrow(() -> new ResourceNotFoundException("Dispute not found: " + disputeId));
        User adminUser = userRepo.findById(admin.getId()).orElse(null);

        d.setAssignedAdmin(adminUser);
        d.setDecision(decision);
        d.setStatus(status);
        d.setResolutionNotes(req.resolutionNotes().trim());
        if ("RESOLVED".equals(status) || "CLOSED".equals(status)) {
            d.setResolvedAt(Instant.now());
            Contract c = d.getContract();
            if (c.getStatus() == ContractStatus.DISPUTED) {
                c.setStatus(ContractStatus.ACTIVE);
                contractRepo.save(c);
            }
        }
        Dispute saved = disputeRepo.save(d);
        auditLogService.record(admin.getId(), admin.getFullName(), admin.getRole().name(),
                "DISPUTE_RESOLVED", "Dispute:" + disputeId, "decision=" + decision + ", status=" + status, null);
        return DisputeDto.from(saved);
    }

    // ---- Scam Reports ----

    @Transactional
    public ScamReportDto fileScamReport(CustomUserPrincipal principal, CreateScamReportRequest req) {
        User reporter = userRepo.findById(principal.getId()).orElseThrow();
        User target = req.targetUserId() != null ? userRepo.findById(req.targetUserId()).orElse(null) : null;
        Project project = req.projectId() != null ? projectRepo.findById(req.projectId()).orElse(null) : null;

        int score = computeRiskScore(req.evidenceText());
        String severity = score >= 70 ? "CRITICAL" : (score >= 40 ? "HIGH" : (score >= 20 ? "MEDIUM" : "LOW"));

        ScamReport saved = scamRepo.save(ScamReport.builder()
                .reporter(reporter)
                .targetUser(target)
                .project(project)
                .category(req.category().trim())
                .severity(severity)
                .aiRiskScore(score)
                .evidenceText(req.evidenceText().trim())
                .status("OPEN")
                .build());

        auditLogService.record(principal.getId(), principal.getFullName(), principal.getRole().name(),
                "SCAM_REPORT_FILED", "ScamReport:" + saved.getId(), "severity=" + severity + ", aiScore=" + score, null);
        return ScamReportDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<ScamReportDto> listMyScamReports(Long userId) {
        return scamRepo.findByReporterIdOrderByCreatedAtDescIdDesc(userId).stream().map(ScamReportDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ScamReportDto> listAllScamReports() {
        return scamRepo.findAllByOrderByCreatedAtDescIdDesc().stream().map(ScamReportDto::from).toList();
    }

    @Transactional
    public ScamReportDto updateScamReport(Long reportId, CustomUserPrincipal admin, UpdateScamReportRequest req) {
        String status = req.status().trim().toUpperCase(Locale.ROOT);
        if (!SCAM_STATUSES.contains(status)) {
            throw new BadRequestException("Unsupported scam report status: " + status);
        }
        ScamReport r = scamRepo.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Scam report not found: " + reportId));
        r.setStatus(status);
        if (req.resolutionNotes() != null) r.setResolutionNotes(req.resolutionNotes().trim());
        ScamReport saved = scamRepo.save(r);
        auditLogService.record(admin.getId(), admin.getFullName(), admin.getRole().name(),
                "SCAM_REPORT_UPDATED", "ScamReport:" + reportId, "status=" + status, null);
        return ScamReportDto.from(saved);
    }

    // ---- Support Tickets ----

    @Transactional
    public SupportTicketDto createTicket(CustomUserPrincipal principal, CreateTicketRequest req) {
        User user = userRepo.findById(principal.getId()).orElseThrow();
        String priority = (req.priority() == null || req.priority().isBlank())
                ? "MEDIUM" : req.priority().trim().toUpperCase(Locale.ROOT);
        if (!TICKET_PRIORITIES.contains(priority)) {
            throw new BadRequestException("Unsupported ticket priority: " + priority);
        }
        SupportTicket saved = ticketRepo.save(SupportTicket.builder()
                .user(user)
                .subject(req.subject().trim())
                .category(req.category().trim())
                .priority(priority)
                .description(req.description().trim())
                .status("OPEN")
                .build());
        return SupportTicketDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDto> listMyTickets(Long userId) {
        return ticketRepo.findByUserIdOrderByCreatedAtDescIdDesc(userId).stream().map(SupportTicketDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDto> listAllTickets() {
        return ticketRepo.findAllByOrderByCreatedAtDescIdDesc().stream().map(SupportTicketDto::from).toList();
    }

    @Transactional
    public SupportTicketDto updateTicketStatus(Long ticketId, CustomUserPrincipal admin, UpdateTicketStatusRequest req) {
        String status = req.status().trim().toUpperCase(Locale.ROOT);
        if (!TICKET_STATUSES.contains(status)) {
            throw new BadRequestException("Unsupported ticket status: " + status);
        }
        SupportTicket t = ticketRepo.findById(ticketId)
                .orElseThrow(() -> new ResourceNotFoundException("Support ticket not found: " + ticketId));
        t.setAssignedAdmin(userRepo.findById(admin.getId()).orElse(null));
        t.setStatus(status);
        return SupportTicketDto.from(ticketRepo.save(t));
    }

    // ---- Admin Users, Projects, Logs & Analytics ----

    @Transactional(readOnly = true)
    public PageResponse<AdminUserSummaryDto> listUsers(int page, int size) {
        var pr = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100));
        return PageResponse.from(userRepo.findAll(pr), AdminUserSummaryDto::from);
    }

    @Transactional
    public AdminUserSummaryDto updateUserStatus(Long userId, CustomUserPrincipal admin, UpdateUserStatusRequest req) {
        if (userId.equals(admin.getId())) {
            throw new BadRequestException("Admin cannot change their own account status");
        }
        AccountStatus next;
        try {
            next = AccountStatus.valueOf(req.accountStatus().trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Unsupported accountStatus: " + req.accountStatus());
        }
        User u = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));
        u.setAccountStatus(next);
        User saved = userRepo.save(u);
        auditLogService.record(admin.getId(), admin.getFullName(), admin.getRole().name(),
                "USER_STATUS_CHANGED", "User:" + userId, "status=" + next.name(), null);
        return AdminUserSummaryDto.from(saved);
    }

    @Transactional(readOnly = true)
    public List<AdminProjectSummaryDto> listAllProjects() {
        return projectRepo.findAll().stream().map(AdminProjectSummaryDto::from).toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogDto> getAuditLogs(int page, int size) {
        var pr = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100));
        return PageResponse.from(auditLogRepo.findAllByOrderByCreatedAtDesc(pr), AuditLogDto::from);
    }

    @Transactional(readOnly = true)
    public PageResponse<AuditLogDto> getAiLogs(int page, int size) {
        var pr = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100));
        return PageResponse.from(auditLogRepo.findByActionOrderByCreatedAtDescIdDesc("AI_QUERY", pr), AuditLogDto::from);
    }

    @Transactional(readOnly = true)
    public AdminAnalyticsResponse getAnalytics() {
        List<User> users = userRepo.findAll();
        long clients = users.stream().filter(u -> u.getRole() == UserRole.CLIENT).count();
        long freelancers = users.stream().filter(u -> u.getRole() == UserRole.FREELANCER).count();
        long admins = users.stream().filter(u -> u.getRole() == UserRole.ADMIN).count();

        List<Project> projects = projectRepo.findAll();
        long openProj = projects.stream().filter(p -> p.getStatus() == ProjectStatus.OPEN).count();
        long activeProj = projects.stream().filter(p -> p.getStatus() == ProjectStatus.ACTIVE).count();
        long doneProj = projects.stream().filter(p -> p.getStatus() == ProjectStatus.COMPLETED).count();

        BigDecimal funded = jdbcTemplate.queryForObject(
                "SELECT COALESCE(SUM(funded_amount), 0) FROM project_budgets", BigDecimal.class);
        BigDecimal released = jdbcTemplate.queryForObject(
                "SELECT COALESCE(SUM(released_amount), 0) FROM project_budgets", BigDecimal.class);
        long pendingWd = withdrawalRepo.findAllByOrderByRequestedAtDescIdDesc().stream()
                .filter(w -> w.getStatus() == WithdrawalStatus.PENDING || w.getStatus() == WithdrawalStatus.PROCESSING)
                .count();

        return new AdminAnalyticsResponse(
                users.size(), clients, freelancers, admins,
                openProj, activeProj, doneProj,
                contractRepo.count(),
                funded != null ? funded : BigDecimal.ZERO,
                released != null ? released : BigDecimal.ZERO,
                disputeRepo.countByStatusIn(List.of("OPEN", "UNDER_REVIEW")),
                scamRepo.countByStatusIn(List.of("OPEN", "INVESTIGATING")),
                ticketRepo.countByStatusIn(List.of("OPEN", "IN_PROGRESS")),
                pendingWd,
                auditLogRepo.countByAction("AI_QUERY")
        );
    }

    private void recomputeFreelancerRating(Long userId) {
        List<Review> published = reviewRepo.findByReviewedUserIdAndModeratedStatusOrderByCreatedAtDescIdDesc(
                userId, "PUBLISHED");
        BigDecimal avg = published.isEmpty()
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(published.stream().mapToInt(Review::getRating).average().orElse(0.0))
                        .setScale(2, RoundingMode.HALF_UP);
        freelancerProfileRepo.findByUserId(userId).ifPresent(fp -> {
            fp.setRatingAverage(avg);
            freelancerProfileRepo.save(fp);
        });
    }

    private int computeRiskScore(String evidence) {
        String lower = evidence.toLowerCase(Locale.ROOT);
        int hits = 0;
        for (String term : SCAM_TERMS) {
            if (lower.contains(term)) hits++;
        }
        return Math.min(100, hits * 30);
    }
}
