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

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BaselineChangeApiTests {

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
    void dualApprovalRevisesBaselineWhilePreservingOriginalImmutability() throws Exception {
        User cl = ensureUser("t11.cl@skillbridge.test", "Client", "Eleven", UserRole.CLIENT);
        User fl = ensureUser("t11.fl@skillbridge.test", "Dev", "Eleven", UserRole.FREELANCER);
        User adm = ensureUser("t11.adm@skillbridge.test", "Admin", "Eleven", UserRole.ADMIN);

        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String admTok = jwtService.generateAccessToken(adm);

        // Setup project -> proposal -> accept (creates baseline & budget)
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T11 Baseline Test\",\"description\":\"Initial scope\",\"budgetMin\":100000,\"budgetMax\":120000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Plan\",\"proposedBudget\":100000.00,\"estimatedDurationDays\":30}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long propId = objectMapper.readTree(prj).path("data").path("id").asLong();

        mockMvc.perform(put("/api/v1/proposals/" + propId + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Freelancer creates change request (+15000, +5 days)
        String crj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/change-requests")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Add Webhook Analytics\",\"category\":\"ADDITIONAL_FEATURE\",\"description\":\"Add chart module\",\"additionalCost\":15000,\"additionalDays\":5}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("PENDING_REVIEW"))
                .andReturn().getResponse().getContentAsString();
        long crId = objectMapper.readTree(crj).path("data").path("id").asLong();

        // Admin cannot decide change request
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/change-requests/" + crId + "/decide")
                        .header("Authorization", "Bearer " + admTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true}"))
                .andExpect(status().isForbidden());

        // Single approval keeps baseline unchanged (PENDING_REVIEW)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/change-requests/" + crId + "/decide")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true,\"notes\":\"Agreed from dev side\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("PENDING_REVIEW"));

        BigDecimal revisedMid = jdbcTemplate.queryForObject(
                "SELECT revised_contract_amount FROM project_baselines WHERE project_id = ?", BigDecimal.class, projectId);
        assertEquals(0, revisedMid.compareTo(new BigDecimal("100000.00")));

        // Duplicate decision by same role rejected (409)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/change-requests/" + crId + "/decide")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true}"))
                .andExpect(status().isConflict());

        // Second approval by Client triggers baseline amendment; original stays 100000.00!
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/change-requests/" + crId + "/decide")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"approved\":true,\"notes\":\"Approved scope add\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"));

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/baseline")
                        .header("Authorization", "Bearer " + admTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.originalContractAmount").value(100000.0))
                .andExpect(jsonPath("$.data.revisedContractAmount").value(115000.0));

        BigDecimal budgetRevised = jdbcTemplate.queryForObject(
                "SELECT revised_contract_amount FROM project_budgets WHERE project_id = ?", BigDecimal.class, projectId);
        assertEquals(0, budgetRevised.compareTo(new BigDecimal("115000.00")));
    }
}
