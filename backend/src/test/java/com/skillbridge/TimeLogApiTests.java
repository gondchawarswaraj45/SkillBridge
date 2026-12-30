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
class TimeLogApiTests {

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
    void hourlyTimeLogsRollUpActualHoursAndRequireClientApproval() throws Exception {
        User cl = ensureUser("t14.cl@skillbridge.test", "Client", "Fourteen", UserRole.CLIENT);
        User fl = ensureUser("t14.fl@skillbridge.test", "Dev", "Fourteen", UserRole.FREELANCER);
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);

        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T14 Hourly App\",\"description\":\"Time tracked\",\"contractModel\":\"HOURLY\",\"budgetMin\":40000,\"budgetMax\":60000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Hourly\",\"proposedBudget\":50000,\"estimatedDurationDays\":20}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        String tj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/tasks")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"API Auth\",\"estimatedHours\":6}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long taskId = objectMapper.readTree(tj).path("data").path("id").asLong();

        String lgj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/time")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"taskId\":" + taskId + ",\"workDate\":\"2026-12-30\",\"startTime\":\"09:00\",\"endTime\":\"11:30\",\"durationMinutes\":150,\"description\":\"JWT filter\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.approvalStatus").value("PENDING"))
                .andReturn().getResponse().getContentAsString();
        long logId = objectMapper.readTree(lgj).path("data").path("id").asLong();

        BigDecimal taskHours = jdbcTemplate.queryForObject("SELECT actual_hours FROM project_tasks WHERE id = ?", BigDecimal.class, taskId);
        assertEquals(0, taskHours.compareTo(new BigDecimal("2.50")));

        // Freelancer cannot approve own hourly log
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/time/" + logId + "/approve")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true}"))
                .andExpect(status().isForbidden());

        // Client approves + summary aggregates correctly
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/time/" + logId + "/approve")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.approvalStatus").value("APPROVED"));

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/time")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalMinutes").value(150))
                .andExpect(jsonPath("$.data.totalHours").value(2.5));
    }
}
