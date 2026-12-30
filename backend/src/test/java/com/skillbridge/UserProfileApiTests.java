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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class UserProfileApiTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true).build()));
    }

    @Test
    void freelancerAndClientProfileApisEnforceRolesAndSupportPublicSearch() throws Exception {
        User fl = ensureUser("t7.fl@skillbridge.test", "Kiran", "Desai", UserRole.FREELANCER);
        User cl = ensureUser("t7.cl@skillbridge.test", "Vikram", "Shah", UserRole.CLIENT);
        String flToken = jwtService.generateAccessToken(fl);
        String clToken = jwtService.generateAccessToken(cl);

        // Public taxonomy accessible
        mockMvc.perform(get("/api/v1/categories")).andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/skills")).andExpect(status().isOk());

        // Client cannot update freelancer profile
        mockMvc.perform(put("/api/v1/freelancers/me")
                        .header("Authorization", "Bearer " + clToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"professionalTitle\":\"Hack\"}"))
                .andExpect(status().isForbidden());

        // Freelancer updates own profile & adds portfolio item
        mockMvc.perform(put("/api/v1/freelancers/me")
                        .header("Authorization", "Bearer " + flToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"professionalTitle\":\"Senior Spring Architect\",\"hourlyRate\":90,\"experienceYears\":6,\"location\":\"Mumbai\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.professionalTitle").value("Senior Spring Architect"));

        mockMvc.perform(post("/api/v1/portfolio")
                        .header("Authorization", "Bearer " + flToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Escrow Ledger Engine\",\"category\":\"FinTech\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("Escrow Ledger Engine"));

        // Public search finds freelancer (order-independent across seeded records)
        mockMvc.perform(get("/api/v1/freelancers?q=Spring"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[?(@.fullName == 'Kiran Desai')]").isNotEmpty());

        // Client updates own company profile
        mockMvc.perform(put("/api/v1/clients/me")
                        .header("Authorization", "Bearer " + clToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"companyName\":\"Apex Tech Corp\",\"industry\":\"FinTech\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.companyName").value("Apex Tech Corp"));
    }
}
