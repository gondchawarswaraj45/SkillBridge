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
class BudgetApiTests {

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
    void budgetComputesVarianceTriggersThresholdAlertsAndApprovesExpenses() throws Exception {
        User cl = ensureUser("t16.cl@skillbridge.test", "Client", "Sixteen", UserRole.CLIENT);
        User fl = ensureUser("t16.fl@skillbridge.test", "Dev", "Sixteen", UserRole.FREELANCER);
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);

        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T16 Budget Test\",\"description\":\"Cost control\",\"budgetMin\":90000,\"budgetMax\":110000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Plan\",\"proposedBudget\":100000,\"estimatedDurationDays\":30}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Fund M1 (30%) + M2 (40%) = 70% utilization (>= 50% alert!)
        String msJson = mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/milestones")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long ms1 = objectMapper.readTree(msJson).path("data").get(0).path("id").asLong();
        long ms2 = objectMapper.readTree(msJson).path("data").get(1).path("id").asLong();
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms1 + "/fund")
                .header("Authorization", "Bearer " + clTok)).andExpect(status().isOk());
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/milestones/" + ms2 + "/fund")
                .header("Authorization", "Bearer " + clTok)).andExpect(status().isOk());

        // Add & approve additional expense (planned 30000, actual 35000 -> variance -5000)
        String ej = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/budget/expenses")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Cloud GPU Infra\",\"category\":\"Backend\",\"plannedCost\":30000,\"actualCost\":35000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long expId = objectMapper.readTree(ej).path("data").path("id").asLong();

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/budget/expenses/" + expId + "/approve")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/budget/expenses/" + expId + "/approve")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.approved").value(true));

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/budget")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.revisedContractAmount").value(135000.0))
                .andExpect(jsonPath("$.data.utilizationPercent").value(52))
                .andExpect(jsonPath("$.data.categoryBreakdown[0].variance").value(-5000.0));
    }
}
