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

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TaskApiTests {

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
    void taskDependenciesBlockStartRejectCyclesAndUpdateOverallProgress() throws Exception {
        User cl = ensureUser("t13.cl@skillbridge.test", "Client", "Thirteen", UserRole.CLIENT);
        User fl = ensureUser("t13.fl@skillbridge.test", "Dev", "Thirteen", UserRole.FREELANCER);
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);

        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T13 Task Graph\",\"description\":\"Dependency enforcement\",\"budgetMin\":40000,\"budgetMax\":60000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Go\",\"proposedBudget\":50000,\"estimatedDurationDays\":20}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Task A (prerequisite)
        String t1j = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/tasks")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Shopping Cart\",\"priority\":\"HIGH\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long taskA = objectMapper.readTree(t1j).path("data").path("id").asLong();

        // Task B depends on Task A -> starts BLOCKED
        String t2j = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/tasks")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Payment Gateway\",\"priority\":\"CRITICAL\",\"dependsOnTaskIds\":[" + taskA + "]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("BLOCKED"))
                .andReturn().getResponse().getContentAsString();
        long taskB = objectMapper.readTree(t2j).path("data").path("id").asLong();

        // Circular dependency A -> B rejected (409)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/tasks/" + taskA + "/dependencies")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"dependsOnTaskId\":" + taskB + "}"))
                .andExpect(status().isConflict());

        // Starting Task B while Task A incomplete -> 409
        mockMvc.perform(put("/api/v1/projects/" + projectId + "/monitoring/tasks/" + taskB + "/status")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"IN_PROGRESS\"}"))
                .andExpect(status().isConflict());

        // Complete Task A -> overall_progress becomes 50% (1/2 tasks)
        mockMvc.perform(put("/api/v1/projects/" + projectId + "/monitoring/tasks/" + taskA + "/status")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isOk());

        assertEquals(50, jdbcTemplate.queryForObject("SELECT overall_progress FROM projects WHERE id = ?", Integer.class, projectId));

        // Now Task B can start cleanly
        mockMvc.perform(put("/api/v1/projects/" + projectId + "/monitoring/tasks/" + taskB + "/status")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"IN_PROGRESS\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"));
    }
}
