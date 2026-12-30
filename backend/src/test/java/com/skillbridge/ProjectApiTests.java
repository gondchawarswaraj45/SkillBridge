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
class ProjectApiTests {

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
    void projectCrudSearchAndOwnershipWorkEndToEnd() throws Exception {
        User owner = ensureUser("t8.owner@skillbridge.test", "Client", "Owner", UserRole.CLIENT);
        User other = ensureUser("t8.other@skillbridge.test", "Other", "Client", UserRole.CLIENT);
        User fl = ensureUser("t8.fl@skillbridge.test", "Dev", "User", UserRole.FREELANCER);

        String ownerToken = jwtService.generateAccessToken(owner);
        String otherToken = jwtService.generateAccessToken(other);
        String flToken = jwtService.generateAccessToken(fl);

        // Unauthenticated /my must return 401
        mockMvc.perform(get("/api/v1/projects/my")).andExpect(status().isUnauthorized());

        // Freelancer cannot post project
        mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + flToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Illegal Bid\",\"description\":\"Should fail\"}"))
                .andExpect(status().isForbidden());

        // Owner creates project
        String resp = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Spring AI Analytics Portal\",\"description\":\"Build RAG monitoring dashboards\",\"budgetMin\":60000,\"budgetMax\":110000,\"contractModel\":\"FIXED_PRICE\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("OPEN"))
                .andReturn().getResponse().getContentAsString();

        long projectId = objectMapper.readTree(resp).path("data").path("id").asLong();

        // Public search finds it
        mockMvc.perform(get("/api/v1/projects?q=Analytics&minBudget=80000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].title").value("Spring AI Analytics Portal"));

        // Other client cannot edit or cancel
        mockMvc.perform(put("/api/v1/projects/" + projectId)
                        .header("Authorization", "Bearer " + otherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Tampered\",\"description\":\"Nope\"}"))
                .andExpect(status().isForbidden());

        // Owner edits and cancels cleanly
        mockMvc.perform(put("/api/v1/projects/" + projectId)
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Spring AI Analytics Portal v2\",\"description\":\"Updated scope\",\"budgetMin\":70000,\"budgetMax\":120000}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.title").value("Spring AI Analytics Portal v2"));

        mockMvc.perform(delete("/api/v1/projects/" + projectId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.cancelled").value(true));
    }
}
