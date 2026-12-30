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
class QualityApiTests {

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
    void qualityMetricsAggregateTestSuitesAndBugs() throws Exception {
        User cl = ensureUser("t17.cl@skillbridge.test", "Client", "Seventeen", UserRole.CLIENT);
        User fl = ensureUser("t17.fl@skillbridge.test", "Dev", "Seventeen", UserRole.FREELANCER);
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);

        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T17 QA Suite\",\"description\":\"Testing coverage\",\"budgetMin\":50000,\"budgetMax\":70000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"QA\",\"proposedBudget\":60000,\"estimatedDurationDays\":20}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // 2 test cases: 1 PASSED, 1 FAILED -> 50% pass rate
        String tc1 = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/quality/test-cases")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"testCaseCode\":\"TC-001\",\"title\":\"Login JWT\",\"testType\":\"SECURITY\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String tc2 = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/quality/test-cases")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"testCaseCode\":\"TC-002\",\"title\":\"Checkout Responsive\",\"testType\":\"UI\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/quality/test-cases/" + objectMapper.readTree(tc1).path("data").path("id").asLong() + "/results")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"PASSED\",\"actualResult\":\"200 OK\"}"))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/quality/test-cases/" + objectMapper.readTree(tc2).path("data").path("id").asLong() + "/results")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"FAILED\",\"actualResult\":\"Overflow on 360px\"}"))
                .andExpect(status().isCreated());

        // Log 1 CRITICAL bug + 1 MEDIUM bug and close the MEDIUM one -> 50% resolution rate
        String b1 = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/quality/bugs")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Payment timeout\",\"description\":\"504\",\"severity\":\"CRITICAL\",\"priority\":\"HIGH\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        String b2 = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/quality/bugs")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Icon padding\",\"description\":\"Minor\",\"severity\":\"MEDIUM\",\"priority\":\"LOW\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();

        mockMvc.perform(put("/api/v1/projects/" + projectId + "/monitoring/quality/bugs/" + objectMapper.readTree(b2).path("data").path("id").asLong() + "/status")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CLOSED\",\"resolutionNotes\":\"Fixed CSS\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/quality")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalTestCases").value(2))
                .andExpect(jsonPath("$.data.testPassPercentage").value(50))
                .andExpect(jsonPath("$.data.bugResolutionRate").value(50))
                .andExpect(jsonPath("$.data.criticalBugs").value(1))
                .andExpect(jsonPath("$.data.qualityScore").value(40));
    }
}
