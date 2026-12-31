package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class GovernanceAndAdminApiTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JdbcTemplate jdbcTemplate;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true)
                        .twoFactorEnabled(role == UserRole.ADMIN).build()));
    }

    @Test
    void reviewsDisputesScamsTicketsAndAdminAnalyticsRbacWorkEndToEnd() throws Exception {
        User cl = ensureUser("t29.cl@skillbridge.test", "Client", "TwentyNine", UserRole.CLIENT);
        User fl = ensureUser("t29.fl@skillbridge.test", "Dev", "TwentyNine", UserRole.FREELANCER);
        User admin = ensureUser("t29.admin@skillbridge.test", "Admin", "TwentyNine", UserRole.ADMIN);

        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String adminTok = jwtService.generateAccessToken(admin);

        jdbcTemplate.update(
                "INSERT INTO freelancer_profiles (user_id, professional_title) VALUES (?, 'Backend Engineer')",
                fl.getId());

        // Setup project + contract
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T29 Governance\",\"description\":\"Admin oversight\",\"budgetMin\":30000,\"budgetMax\":50000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Ready\",\"proposedBudget\":40000,\"estimatedDurationDays\":20}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String cJson = mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long contractId = objectMapper.readTree(cJson).path("data").path("id").asLong();

        // Review submission updates freelancer rating average -> 5.00; duplicate returns 409
        String revJson = mockMvc.perform(post("/api/v1/reviews")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + ",\"reviewedUserId\":" + fl.getId() + ",\"rating\":5,\"comment\":\"Great work\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long revId = objectMapper.readTree(revJson).path("data").path("id").asLong();
        mockMvc.perform(post("/api/v1/reviews")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + ",\"reviewedUserId\":" + fl.getId() + ",\"rating\":4}"))
                .andExpect(status().isConflict());
        BigDecimal rating = jdbcTemplate.queryForObject(
                "SELECT rating_average FROM freelancer_profiles WHERE user_id = ?", BigDecimal.class, fl.getId());
        assertEquals(0, new BigDecimal("5.00").compareTo(rating));

        // Admin hides review -> rating recomputes to 0.00
        mockMvc.perform(put("/api/v1/admin/reviews/" + revId + "/moderate")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"moderatedStatus\":\"HIDDEN\"}"))
                .andExpect(status().isOk());
        BigDecimal hiddenRating = jdbcTemplate.queryForObject(
                "SELECT rating_average FROM freelancer_profiles WHERE user_id = ?", BigDecimal.class, fl.getId());
        assertEquals(0, BigDecimal.ZERO.compareTo(hiddenRating));

        // Dispute open -> contract becomes DISPUTED; Admin resolves -> contract ACTIVE again
        String dispJson = mockMvc.perform(post("/api/v1/disputes")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + ",\"contractId\":" + contractId + ",\"reason\":\"Delayed milestone\",\"description\":\"Missed deadline\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long dispId = objectMapper.readTree(dispJson).path("data").path("id").asLong();
        assertEquals("DISPUTED", jdbcTemplate.queryForObject("SELECT status FROM contracts WHERE id = ?", String.class, contractId));

        mockMvc.perform(put("/api/v1/admin/disputes/" + dispId + "/resolve")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"SPLIT_SETTLEMENT\",\"status\":\"RESOLVED\",\"resolutionNotes\":\"Partial milestone settlement agreed\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.decision").value("SPLIT_SETTLEMENT"));
        assertEquals("ACTIVE", jdbcTemplate.queryForObject("SELECT status FROM contracts WHERE id = ?", String.class, contractId));

        // Scam report auto-scores off-platform lures
        String scamJson = mockMvc.perform(post("/api/v1/scam-reports")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"targetUserId\":" + cl.getId() + ",\"projectId\":" + projectId + ",\"category\":\"OFF_PLATFORM\",\"evidenceText\":\"Asked to pay on telegram via gift card\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.aiRiskScore").value(60))
                .andExpect(jsonPath("$.data.severity").value("HIGH"))
                .andReturn().getResponse().getContentAsString();
        long scamId = objectMapper.readTree(scamJson).path("data").path("id").asLong();

        mockMvc.perform(put("/api/v1/admin/scam-reports/" + scamId + "/status")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"INVESTIGATING\",\"resolutionNotes\":\"Reviewing chat history\"}"))
                .andExpect(status().isOk());

        // Support ticket creation + Admin update
        String tktJson = mockMvc.perform(post("/api/v1/support-tickets")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"subject\":\"Invoice download help\",\"category\":\"BILLING\",\"priority\":\"HIGH\",\"description\":\"Need GST invoice copy\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long tktId = objectMapper.readTree(tktJson).path("data").path("id").asLong();
        mockMvc.perform(put("/api/v1/admin/support-tickets/" + tktId + "/status")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"RESOLVED\"}"))
                .andExpect(status().isOk());

        // Non-admin blocked from /api/v1/admin/**
        mockMvc.perform(get("/api/v1/admin/analytics")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isForbidden());

        // Admin analytics, read-only monitoring oversight, audit logs & AI logs
        mockMvc.perform(get("/api/v1/admin/analytics")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalUsers").isNumber())
                .andExpect(jsonPath("$.data.totalContracts").isNumber());

        mockMvc.perform(get("/api/v1/admin/projects/" + projectId + "/monitoring")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("ADMIN"));

        mockMvc.perform(get("/api/v1/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").isNumber());

        mockMvc.perform(get("/api/v1/admin/ai-logs")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk());

        // Admin self-suspension blocked (400)
        mockMvc.perform(put("/api/v1/admin/users/" + admin.getId() + "/status")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"accountStatus\":\"SUSPENDED\"}"))
                .andExpect(status().isBadRequest());
    }
}
