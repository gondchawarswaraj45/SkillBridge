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
class ProposalApiTests {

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
    void proposalBiddingLifecycleEnforcesUniquenessAndOwnership() throws Exception {
        User cl = ensureUser("t9.cl@skillbridge.test", "Client", "Nine", UserRole.CLIENT);
        User fl1 = ensureUser("t9.fl1@skillbridge.test", "Dev", "One", UserRole.FREELANCER);
        User fl2 = ensureUser("t9.fl2@skillbridge.test", "Dev", "Two", UserRole.FREELANCER);

        String clTok = jwtService.generateAccessToken(cl);
        String fl1Tok = jwtService.generateAccessToken(fl1);
        String fl2Tok = jwtService.generateAccessToken(fl2);

        String projResp = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T9 Bidding Marketplace\",\"description\":\"Full milestone project\",\"budgetMin\":40000,\"budgetMax\":80000}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(projResp).path("data").path("id").asLong();

        String propResp = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + fl1Tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Experienced Spring Boot architect\",\"proposedBudget\":65000,\"estimatedDurationDays\":30}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("SUBMITTED"))
                .andReturn().getResponse().getContentAsString();
        long propId = objectMapper.readTree(propResp).path("data").path("id").asLong();

        // Duplicate bid rejected with 409
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + fl1Tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Duplicate\",\"proposedBudget\":60000,\"estimatedDurationDays\":28}"))
                .andExpect(status().isConflict());

        // Client shortlists proposal
        mockMvc.perform(put("/api/v1/proposals/" + propId + "/shortlist")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SHORTLISTED"));

        // Second freelancer cannot withdraw first freelancer's proposal
        mockMvc.perform(put("/api/v1/proposals/" + propId + "/withdraw")
                        .header("Authorization", "Bearer " + fl2Tok))
                .andExpect(status().isForbidden());

        // Freelancer withdraws own proposal
        mockMvc.perform(put("/api/v1/proposals/" + propId + "/withdraw")
                        .header("Authorization", "Bearer " + fl1Tok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("WITHDRAWN"));
    }
}
