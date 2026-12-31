package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import com.skillbridge.integration.ai.RateLimitAdvisor;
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

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProjectAiAssistantAndReportTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private RateLimitAdvisor rateLimitAdvisor;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true)
                        .twoFactorEnabled(role == UserRole.ADMIN).build()));
    }

    @Test
    void groundedAiAssistantSeparatesFactsFromPredictionsAndPersistsPeriodicReports() throws Exception {
        User cl = ensureUser("t27.cl@skillbridge.test", "Client", "TwentySeven", UserRole.CLIENT);
        User fl = ensureUser("t27.fl@skillbridge.test", "Dev", "TwentySeven", UserRole.FREELANCER);
        User outsider = ensureUser("t27.out@skillbridge.test", "Out", "TwentySeven", UserRole.CLIENT);
        User admin = ensureUser("t27.admin@skillbridge.test", "Admin", "TwentySeven", UserRole.ADMIN);
        rateLimitAdvisor.resetForUser(cl.getId());
        rateLimitAdvisor.resetForUser(fl.getId());
        rateLimitAdvisor.resetForUser(admin.getId());

        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String outTok = jwtService.generateAccessToken(outsider);
        String adminTok = jwtService.generateAccessToken(admin);

        // Setup project + accepted contract
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T27 Grounded AI\",\"description\":\"Monitoring assistant\",\"budgetMin\":80000,\"budgetMax\":120000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Go\",\"proposedBudget\":100000,\"estimatedDurationDays\":40}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Seed real blocked task + incomplete feature
        jdbcTemplate.update(
                "INSERT INTO project_tasks (project_id, title, status, progress_percent) VALUES (?, 'Payment Webhook Integration', 'BLOCKED', 20)",
                projectId);
        jdbcTemplate.update(
                "INSERT INTO project_features (project_id, title, category, status, progress_percent) VALUES (?, 'Order Checkout', 'Core', 'IN_PROGRESS', 40)",
                projectId);

        // Outsider blocked from AI assistant
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/ai/chat")
                        .header("Authorization", "Bearer " + outTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"What tasks are blocked?\"}"))
                .andExpect(status().isForbidden());

        // Client asks /chat about blocked tasks -> grounded in real DB data
        String chatResp = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/ai/chat")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Which tasks are blocked right now?\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.verifiedFacts.length()").value(8))
                .andExpect(jsonPath("$.data.predictions.length()").value(2))
                .andExpect(jsonPath("$.data.toolsInvoked.length()").value(7))
                .andExpect(jsonPath("$.data.isPrediction").value(true))
                .andReturn().getResponse().getContentAsString();
        assertTrue(chatResp.contains("Payment Webhook Integration"));

        // Legacy /query alias works for read-only Admin
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/ai/query")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Which features are incomplete?\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.answer").value(org.hamcrest.Matchers.containsString("Order Checkout")));

        // Admin cannot generate/persist reports (read-only)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/ai/reports")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"reportPeriod\":\"WEEKLY\"}"))
                .andExpect(status().isForbidden());

        // Freelancer generates DAILY, WEEKLY, MONTHLY reports
        for (String period : new String[]{"DAILY", "WEEKLY", "MONTHLY"}) {
            String rpt = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/ai/reports")
                            .header("Authorization", "Bearer " + flTok)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"reportPeriod\":\"" + period + "\"}"))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.data.reportPeriod").value(period))
                    .andReturn().getResponse().getContentAsString();
            assertTrue(rpt.contains("Verified Project Facts"));
            assertTrue(rpt.contains("AI Estimates & Forecasts"));
        }

        // Filter reports by MONTHLY -> 1 record
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/ai/reports")
                        .param("period", "MONTHLY")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1));
    }
}
