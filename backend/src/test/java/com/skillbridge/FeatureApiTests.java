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
class FeatureApiTests {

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
    void featureLifecycleEnforcesRevisionCycleAndClientOnlyApproval() throws Exception {
        User cl = ensureUser("t12.cl@skillbridge.test", "Client", "Twelve", UserRole.CLIENT);
        User fl = ensureUser("t12.fl@skillbridge.test", "Dev", "Twelve", UserRole.FREELANCER);
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);

        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T12 Feature Scope\",\"description\":\"E-commerce build\",\"budgetMin\":50000,\"budgetMax\":80000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Plan\",\"proposedBudget\":60000,\"estimatedDurationDays\":25}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long propId = objectMapper.readTree(prj).path("data").path("id").asLong();

        mockMvc.perform(put("/api/v1/proposals/" + propId + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Create feature -> update progress -> submit -> revision -> resubmit -> approve
        String fj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Shopping Cart\",\"category\":\"Core\",\"priority\":\"HIGH\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("NOT_STARTED"))
                .andReturn().getResponse().getContentAsString();
        long featId = objectMapper.readTree(fj).path("data").path("id").asLong();

        mockMvc.perform(put("/api/v1/projects/" + projectId + "/monitoring/features/" + featId)
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"progressPercent\":60}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("IN_PROGRESS"));

        // Client cannot submit on behalf of freelancer
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features/" + featId + "/submit")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features/" + featId + "/submit")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("UNDER_REVIEW"));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features/" + featId + "/request-revision")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"notes\":\"Add coupon edge-case validation\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("REVISION_REQUESTED"));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features/" + featId + "/submit")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("RESUBMITTED"));

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features/" + featId + "/approve")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features/" + featId + "/approve")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"))
                .andExpect(jsonPath("$.data.approvedByClient").value(true));
    }
}
