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
class MilestoneApiTests {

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
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true).build()));
    }

    @Test
    void milestoneFundSubmitApproveReleasesEscrowOnceAndUpdatesBudget() throws Exception {
        User cl = ensureUser("t15.cl@skillbridge.test", "Client", "Fifteen", UserRole.CLIENT);
        User fl = ensureUser("t15.fl@skillbridge.test", "Dev", "Fifteen", UserRole.FREELANCER);
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);

        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T15 Escrow Milestone\",\"description\":\"Full escrow cycle\",\"budgetMin\":90000,\"budgetMax\":110000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Plan\",\"proposedBudget\":100000,\"estimatedDurationDays\":30}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Fetch auto-seeded Milestone #1 (30,000.00)
        String msList = mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/milestones")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long ms1 = objectMapper.readTree(msList).path("data").get(0).path("id").asLong();

        // Cannot submit unfunded milestone (409)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1 + "/submit")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"notes\":\"Trying early\"}"))
                .andExpect(status().isConflict());

        // Client funds milestone -> duplicate funding rejected (409)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1 + "/fund")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.paymentStatus").value("FUNDED"));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1 + "/fund")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isConflict());

        // Freelancer submits -> cannot self-approve (403)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1 + "/submit")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"notes\":\"Architecture docs ready\",\"githubUrl\":\"https://github.com/org/repo\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SUBMITTED"));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1 + "/approve")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isForbidden());

        // Client approves -> PAID, released = 30000, pending = 0, duplicate release blocked (409)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1 + "/approve")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.paymentStatus").value("PAID"))
                .andExpect(jsonPath("$.data.status").value("COMPLETED"));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1 + "/approve")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isConflict());

        BigDecimal released = jdbcTemplate.queryForObject(
                "SELECT released_amount FROM project_budgets WHERE project_id = ?", BigDecimal.class, projectId);
        BigDecimal pending = jdbcTemplate.queryForObject(
                "SELECT pending_amount FROM project_budgets WHERE project_id = ?", BigDecimal.class, projectId);
        assertEquals(0, released.compareTo(new BigDecimal("30000.00")));
        assertEquals(0, pending.compareTo(BigDecimal.ZERO));
        assertEquals(2, jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM project_transactions WHERE project_id = ?", Integer.class, projectId));
    }
}
