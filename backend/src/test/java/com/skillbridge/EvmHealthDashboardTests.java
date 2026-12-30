package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import com.skillbridge.monitoring.HealthSnapshotScheduler;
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

import java.time.LocalDate;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EvmHealthDashboardTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private HealthSnapshotScheduler snapshotScheduler;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true)
                        .twoFactorEnabled(role == UserRole.ADMIN).build()));
    }

    @Test
    void evmMatchesSpecificationFormulaeHealthTransitionsAndSnapshotsPersist() throws Exception {
        User cl = ensureUser("t20.cl@skillbridge.test", "Client", "Twenty", UserRole.CLIENT);
        User fl = ensureUser("t20.fl@skillbridge.test", "Dev", "Twenty", UserRole.FREELANCER);
        User other = ensureUser("t20.other@skillbridge.test", "Other", "Twenty", UserRole.CLIENT);
        User admin = ensureUser("t20.admin@skillbridge.test", "Admin", "Twenty", UserRole.ADMIN);

        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String otherTok = jwtService.generateAccessToken(other);
        String adminTok = jwtService.generateAccessToken(admin);

        // Create ₹1,00,000 / 40-day project
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T20 EVM Marketplace\",\"description\":\"Exact EVM check\",\"budgetMin\":90000,\"budgetMax\":110000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Accepted\",\"proposedBudget\":100000,\"estimatedDurationDays\":40}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Set baseline timeline to exactly 60% elapsed (24 / 40 days)
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        jdbcTemplate.update(
                "UPDATE project_baselines SET start_date = ?, original_deadline = ?, revised_deadline = ? WHERE project_id = ?",
                today.minusDays(24), today.plusDays(16), today.plusDays(16), projectId);

        // Set tasks, feature, and milestones all at 45% progress -> overallProgress = 45%
        jdbcTemplate.update(
                "INSERT INTO project_tasks (project_id, title, progress_percent, status) VALUES (?, 'Core API', 45, 'IN_PROGRESS')",
                projectId);
        jdbcTemplate.update(
                "INSERT INTO project_features (project_id, title, category, progress_percent, status) VALUES (?, 'Checkout', 'Core', 45, 'IN_PROGRESS')",
                projectId);
        jdbcTemplate.update("UPDATE project_milestones SET progress_percent = 45, status = 'IN_PROGRESS' WHERE project_id = ?",
                projectId);

        // Record actual expense ₹50,000 -> AC = 50,000 (while PV=60,000, EV=45,000, SV=-15,000, CV=-5,000, SPI=0.75, CPI=0.90)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/budget/expenses")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Engineering Sprint 1\",\"category\":\"Backend\",\"plannedCost\":45000,\"actualCost\":50000}"))
                .andExpect(status().isCreated());

        // Unrelated client blocked; owning client & admin allowed
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring")
                        .header("Authorization", "Bearer " + otherTok))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.overallProgress").value(45))
                .andExpect(jsonPath("$.data.timeElapsedPercent").value(60))
                .andExpect(jsonPath("$.data.healthStatus").value("YELLOW"))
                .andExpect(jsonPath("$.data.healthLabel").value("At Risk"))
                .andExpect(jsonPath("$.data.evm.bac").value(100000.0))
                .andExpect(jsonPath("$.data.evm.plannedValue").value(60000.0))
                .andExpect(jsonPath("$.data.evm.earnedValue").value(45000.0))
                .andExpect(jsonPath("$.data.evm.actualCost").value(50000.0))
                .andExpect(jsonPath("$.data.evm.scheduleVariance").value(-15000.0))
                .andExpect(jsonPath("$.data.evm.costVariance").value(-5000.0))
                .andExpect(jsonPath("$.data.evm.spi").value(0.75))
                .andExpect(jsonPath("$.data.evm.cpi").value(0.9))
                .andExpect(jsonPath("$.data.evm.actualCostBasis").value("REPORTED_EXPENSES"))
                .andExpect(jsonPath("$.data.healthReasons[0]").isString());

        // Admin can read performance but cannot trigger snapshot creation
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/performance")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.evm.spi").value(0.75));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/snapshots")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isForbidden());

        // Participant captures snapshot
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/snapshots")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.healthStatus").value("YELLOW"))
                .andExpect(jsonPath("$.data.spi").value(0.75))
                .andExpect(jsonPath("$.data.cpi").value(0.9));

        // Add 2 critical bugs -> health flips to RED (Critical)
        for (int i = 1; i <= 2; i++) {
            mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/quality/bugs")
                            .header("Authorization", "Bearer " + clTok)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"title\":\"Critical bug " + i + "\",\"description\":\"Blocker\",\"severity\":\"CRITICAL\",\"priority\":\"CRITICAL\"}"))
                    .andExpect(status().isCreated());
        }

        // Scheduler captures snapshots for all ACTIVE projects
        snapshotScheduler.captureActiveProjectSnapshots();

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/snapshots")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].healthStatus").value("RED"))
                .andExpect(jsonPath("$.data[0].healthLabel").value("Critical"));

        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM project_health_snapshots WHERE project_id = ?", Integer.class, projectId);
        assertTrue(count != null && count >= 2);
    }
}
