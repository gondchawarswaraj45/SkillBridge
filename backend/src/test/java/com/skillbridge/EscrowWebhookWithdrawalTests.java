package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import com.skillbridge.integration.payment.AlertScheduler;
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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EscrowWebhookWithdrawalTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private PaymentProperties paymentProperties;
    @Autowired private AlertScheduler alertScheduler;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true)
                        .twoFactorEnabled(role == UserRole.ADMIN).build()));
    }

    @Test
    void escrowOrdersHmacIdempotentWebhooksWithdrawalsAndAlertSchedulerWorkEndToEnd() throws Exception {
        User cl = ensureUser("t28.cl@skillbridge.test", "Client", "TwentyEight", UserRole.CLIENT);
        User fl = ensureUser("t28.fl@skillbridge.test", "Dev", "TwentyEight", UserRole.FREELANCER);
        User admin = ensureUser("t28.admin@skillbridge.test", "Admin", "TwentyEight", UserRole.ADMIN);

        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String adminTok = jwtService.generateAccessToken(admin);

        // Ensure freelancer profile exists with ₹5,000 balance
        jdbcTemplate.update(
                "INSERT INTO freelancer_profiles (user_id, professional_title, wallet_balance) VALUES (?, 'Fullstack Dev', 5000.00)",
                fl.getId());

        // Setup project + contract
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T28 Escrow Payments\",\"description\":\"Razorpay HMAC\",\"budgetMin\":50000,\"budgetMax\":70000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Go\",\"proposedBudget\":60000,\"estimatedDurationDays\":25}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        long msId = jdbcTemplate.queryForObject(
                "SELECT id FROM project_milestones WHERE project_id = ? AND milestone_number = 1", Long.class, projectId);

        // Client initiates Razorpay sandbox order
        String orderJson = mockMvc.perform(post("/api/v1/payments/escrow/order")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + ",\"milestoneId\":" + msId + ",\"provider\":\"RAZORPAY\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PENDING"))
                .andReturn().getResponse().getContentAsString();
        String ref = objectMapper.readTree(orderJson).path("data").path("referenceCode").asString();

        // Unsigned / tampered webhook rejected (401)
        String webhookBody = "{\"referenceCode\":\"" + ref + "\",\"status\":\"CAPTURED\"}";
        mockMvc.perform(post("/api/v1/payments/webhooks/razorpay")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Razorpay-Signature", "bad_signature")
                        .content(webhookBody))
                .andExpect(status().isUnauthorized());

        // Valid HMAC-signed webhook funds milestone & budget
        String validSig = EscrowService.computeHmacSha256Hex(webhookBody, paymentProperties.getRazorpayWebhookSecret());
        mockMvc.perform(post("/api/v1/payments/webhooks/razorpay")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Razorpay-Signature", validSig)
                        .content(webhookBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.processed").value(true))
                .andExpect(jsonPath("$.data.idempotentReplay").value(false))
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        BigDecimal fundedAfterFirst = jdbcTemplate.queryForObject(
                "SELECT funded_amount FROM project_budgets WHERE project_id = ?", BigDecimal.class, projectId);

        // Replay identical signed webhook -> idempotent no-op (zero double funding!)
        mockMvc.perform(post("/api/v1/payments/webhooks/razorpay")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("X-Razorpay-Signature", validSig)
                        .content(webhookBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.processed").value(false))
                .andExpect(jsonPath("$.data.idempotentReplay").value(true));

        BigDecimal fundedAfterReplay = jdbcTemplate.queryForObject(
                "SELECT funded_amount FROM project_budgets WHERE project_id = ?", BigDecimal.class, projectId);
        assertEquals(0, fundedAfterFirst.compareTo(fundedAfterReplay));

        // Withdrawal request exceeding wallet rejected (400)
        mockMvc.perform(post("/api/v1/payments/withdrawals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":9999,\"payoutMethod\":\"UPI\",\"accountMask\":\"dev@okaxis\"}"))
                .andExpect(status().isBadRequest());

        // Valid withdrawal deducts balance & masks account; Admin marks FAILED -> wallet refunded!
        String wdJson = mockMvc.perform(post("/api/v1/payments/withdrawals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":2000,\"payoutMethod\":\"BANK_TRANSFER\",\"accountMask\":\"123456789012\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.accountMask").value("XXXX-9012"))
                .andReturn().getResponse().getContentAsString();
        JsonNode wdData = objectMapper.readTree(wdJson).path("data");
        long wdId = wdData.path("id").asLong();

        BigDecimal midBalance = jdbcTemplate.queryForObject(
                "SELECT wallet_balance FROM freelancer_profiles WHERE user_id = ?", BigDecimal.class, fl.getId());
        assertEquals(0, new BigDecimal("3000.00").compareTo(midBalance));

        mockMvc.perform(put("/api/v1/payments/withdrawals/" + wdId + "/status")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"FAILED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("FAILED"));

        BigDecimal refundedBalance = jdbcTemplate.queryForObject(
                "SELECT wallet_balance FROM freelancer_profiles WHERE user_id = ?", BigDecimal.class, fl.getId());
        assertEquals(0, new BigDecimal("5000.00").compareTo(refundedBalance));

        // Finalized withdrawal cannot be re-processed (409)
        mockMvc.perform(put("/api/v1/payments/withdrawals/" + wdId + "/status")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isConflict());

        // AlertScheduler emits notifications for overdue task
        jdbcTemplate.update(
                "INSERT INTO project_tasks (project_id, title, status, expected_end_date) VALUES (?, 'Late API', 'IN_PROGRESS', ?)",
                projectId, LocalDate.now(ZoneOffset.UTC).minusDays(2));
        assertTrue(alertScheduler.scanAndEmitAlerts() >= 1);
    }
}
