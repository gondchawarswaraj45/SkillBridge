package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import com.skillbridge.integration.ai.RateLimitAdvisor;
import com.skillbridge.integration.payment.EscrowService;
import com.skillbridge.integration.payment.PaymentProperties;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end golden path verifying SkillBridge from registration through contract baseline,
 * monitoring execution, HMAC escrow funding, milestone release, invoice generation,
 * grounded AI assistant/reports, withdrawal payout, review rating, and Admin analytics.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FullLifecycleEndToEndTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private PaymentProperties paymentProperties;
    @Autowired private RateLimitAdvisor rateLimitAdvisor;

    @Test
    void completeMarketplaceMonitoringEscrowAiAndGovernanceLifecycle() throws Exception {
        // 1. Register Client & Freelancer via public Auth API
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"E2E Client\",\"email\":\"t30.client@skillbridge.test\",\"password\":\"StrongPass1\",\"role\":\"CLIENT\"}"))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"E2E Freelancer\",\"email\":\"t30.freelancer@skillbridge.test\",\"password\":\"StrongPass1\",\"role\":\"FREELANCER\"}"))
                .andExpect(status().isCreated());

        User cl = userRepository.findByEmailIgnoreCase("t30.client@skillbridge.test").orElseThrow();
        User fl = userRepository.findByEmailIgnoreCase("t30.freelancer@skillbridge.test").orElseThrow();
        User admin = userRepository.findByEmailIgnoreCase("t30.admin@skillbridge.test").orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName("E2E").lastName("Admin").fullName("E2E Admin")
                        .email("t30.admin@skillbridge.test").passwordHash(passwordEncoder.encode("StrongPass1"))
                        .role(UserRole.ADMIN).accountStatus(AccountStatus.ACTIVE)
                        .emailVerified(true).twoFactorEnabled(true).build()));

        // Ensure freelancer profile exists for wallet/rating tracking
        if (jdbcTemplate.queryForObject("SELECT COUNT(*) FROM freelancer_profiles WHERE user_id = ?", Integer.class, fl.getId()) == 0) {
            jdbcTemplate.update("INSERT INTO freelancer_profiles (user_id, professional_title) VALUES (?, 'Full-Stack Engineer')", fl.getId());
        }

        rateLimitAdvisor.resetForUser(cl.getId());
        rateLimitAdvisor.resetForUser(fl.getId());
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String adminTok = jwtService.generateAccessToken(admin);

        // 2. Post ₹90,000 project -> Freelancer bids -> Client accepts atomically
        String projJson = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T30 Golden Path Marketplace\",\"description\":\"Full lifecycle verification\",\"budgetMin\":80000,\"budgetMax\":100000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(projJson).path("data").path("id").asLong();

        String propJson = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Delivering end-to-end with SkillBridge\",\"proposedBudget\":90000,\"estimatedDurationDays\":30}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long propId = objectMapper.readTree(propJson).path("data").path("id").asLong();

        mockMvc.perform(put("/api/v1/proposals/" + propId + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // 3. Create feature, task, time log, deliverable v1.0 & approve deliverable
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Escrow Checkout\",\"category\":\"Payments\",\"priority\":\"HIGH\"}"))
                .andExpect(status().isCreated());

        String taskJson = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/tasks")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Wire Razorpay Webhooks\",\"estimatedHours\":12}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long taskId = objectMapper.readTree(taskJson).path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/time")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"taskId\":" + taskId + ",\"workDate\":\"2026-12-31\",\"startTime\":\"09:00\",\"endTime\":\"13:00\",\"durationMinutes\":240,\"description\":\"Webhook HMAC implementation\"}"))
                .andExpect(status().isCreated());

        String delJson = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"moduleName\":\"Escrow Module\",\"category\":\"SOURCE_CODE\",\"versionNumber\":\"1.0\",\"fileName\":\"escrow-v1.zip\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long delId = objectMapper.readTree(delJson).path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + delId + "/approve")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"notes\":\"Approved for Milestone 1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.latestApprovalStatus").value("APPROVED"));

        // 4. Fund Milestone #1 via Razorpay sandbox order + HMAC-signed webhook (with replay guard)
        long ms1Id = jdbcTemplate.queryForObject(
                "SELECT id FROM project_milestones WHERE project_id = ? AND milestone_number = 1", Long.class, projectId);
        BigDecimal ms1Budget = jdbcTemplate.queryForObject(
                "SELECT budget FROM project_milestones WHERE id = ?", BigDecimal.class, ms1Id);

        String orderJson = mockMvc.perform(post("/api/v1/payments/escrow/order")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + ",\"milestoneId\":" + ms1Id + ",\"provider\":\"RAZORPAY\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String ref = objectMapper.readTree(orderJson).path("data").path("referenceCode").asString();
        String hookBody = "{\"referenceCode\":\"" + ref + "\",\"status\":\"CAPTURED\"}";
        String sig = EscrowService.computeHmacSha256Hex(hookBody, paymentProperties.getRazorpayWebhookSecret());

        mockMvc.perform(post("/api/v1/payments/webhooks/razorpay")
                        .contentType(MediaType.APPLICATION_JSON).header("X-Razorpay-Signature", sig).content(hookBody))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.processed").value(true));
        mockMvc.perform(post("/api/v1/payments/webhooks/razorpay")
                        .contentType(MediaType.APPLICATION_JSON).header("X-Razorpay-Signature", sig).content(hookBody))
                .andExpect(status().isOk()).andExpect(jsonPath("$.data.idempotentReplay").value(true));

        // 5. Submit & release Milestone #1 -> credits freelancer wallet
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1Id + "/submit")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"notes\":\"Milestone 1 complete\"}"))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1Id + "/approve")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.paymentStatus").value("PAID"));

        // 6. Download printable HTML invoice receipt for release transaction
        long relTxnId = jdbcTemplate.queryForObject(
                "SELECT id FROM project_transactions WHERE project_id = ? AND txn_type = 'MILESTONE_RELEASE'",
                Long.class, projectId);
        String htmlInv = mockMvc.perform(get("/api/v1/invoices/transactions/" + relTxnId + "/html")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        assertTrue(htmlInv.contains("SkillBridge Escrow Invoice"));

        // 7. Chat + meeting + grounded AI assistant + weekly report
        String convJson = mockMvc.perform(post("/api/v1/conversations")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + ",\"subject\":\"E2E Sync\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long convId = objectMapper.readTree(convJson).path("data").path("id").asLong();
        mockMvc.perform(post("/api/v1/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Great Milestone 1 delivery!\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/meetings")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Milestone 2 Kickoff\",\"scheduledAt\":\"" + Instant.now().plusSeconds(7200) + "\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/ai/chat")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"What is the current project status and budget?\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.verifiedFacts.length()").value(8));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/ai/reports")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reportPeriod\":\"WEEKLY\"}"))
                .andExpect(status().isCreated());

        // 8. Live EVM dashboard & Freelancer withdrawal payout
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.evm.bac").value(90000.0));

        String wdJson = mockMvc.perform(post("/api/v1/payments/withdrawals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":10000,\"payoutMethod\":\"UPI\",\"accountMask\":\"e2e@okicici\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long wdId = objectMapper.readTree(wdJson).path("data").path("id").asLong();
        mockMvc.perform(put("/api/v1/payments/withdrawals/" + wdId + "/status")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isOk());

        BigDecimal remaining = jdbcTemplate.queryForObject(
                "SELECT wallet_balance FROM freelancer_profiles WHERE user_id = ?", BigDecimal.class, fl.getId());
        assertEquals(0, ms1Budget.subtract(new BigDecimal("10000.00")).compareTo(remaining));

        // 9. Review submission + Admin analytics & AI logs
        mockMvc.perform(post("/api/v1/reviews")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + ",\"reviewedUserId\":" + fl.getId() + ",\"rating\":5,\"comment\":\"Flawless E2E delivery\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/admin/analytics")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalContracts").isNumber())
                .andExpect(jsonPath("$.data.aiQueriesCount").isNumber());
        mockMvc.perform(get("/api/v1/admin/ai-logs")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").isNumber());
    }
}
