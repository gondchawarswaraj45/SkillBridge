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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class RiskResourceApiTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true).build()));
    }

    @Test
    void riskScoringIssuesAndResourceUtilizationComputeAccurately() throws Exception {
        User cl = ensureUser("t18.cl@skillbridge.test", "Client", "Eighteen", UserRole.CLIENT);
        User fl = ensureUser("t18.fl@skillbridge.test", "Dev", "Eighteen", UserRole.FREELANCER);
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);

        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T18 Risk Resources\",\"description\":\"Governance\",\"budgetMin\":50000,\"budgetMax\":70000}"))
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

        // Risk HIGH x HIGH -> score 90
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/risks")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Payment API Delay\",\"description\":\"Sandbox flaky\",\"category\":\"TECHNICAL\",\"probability\":\"HIGH\",\"impact\":\"HIGH\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.riskScore").value(90));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/issues")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Missing Gateway Credentials\",\"description\":\"Awaiting keys\",\"priority\":\"HIGH\"}"))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/risks")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.highRisksCount").value(1))
                .andExpect(jsonPath("$.data.openIssuesCount").value(1));

        // Resource 40h capacity + 20h task assignment -> 50% utilization
        String tj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/tasks")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Backend Core\",\"estimatedHours\":20}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long taskId = objectMapper.readTree(tj).path("data").path("id").asLong();

        String rj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/resources")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"memberName\":\"Dev Eighteen\",\"roleTitle\":\"Backend Lead\",\"weeklyCapacityHours\":40}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long resId = objectMapper.readTree(rj).path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/resources/assign")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"resourceId\":" + resId + ",\"taskId\":" + taskId + ",\"allocatedHours\":20}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/resources")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].utilizationPercent").value(50));
    }
}
