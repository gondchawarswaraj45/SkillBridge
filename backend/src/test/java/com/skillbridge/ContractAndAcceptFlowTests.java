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
class ContractAndAcceptFlowTests {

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
    void acceptProposalAtomicallyCreatesContractBaselineBudgetAndMilestones() throws Exception {
        User cl = ensureUser("t10.cl@skillbridge.test", "Client", "Ten", UserRole.CLIENT);
        User fl1 = ensureUser("t10.fl1@skillbridge.test", "Winner", "Dev", UserRole.FREELANCER);
        User fl2 = ensureUser("t10.fl2@skillbridge.test", "Runner", "Up", UserRole.FREELANCER);
        User stranger = ensureUser("t10.str@skillbridge.test", "Stranger", "Client", UserRole.CLIENT);

        String clTok = jwtService.generateAccessToken(cl);
        String fl1Tok = jwtService.generateAccessToken(fl1);
        String fl2Tok = jwtService.generateAccessToken(fl2);
        String strTok = jwtService.generateAccessToken(stranger);

        String pJson = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T10 Escrow Build\",\"description\":\"Production fintech app\",\"budgetMin\":80000,\"budgetMax\":120000}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pJson).path("data").path("id").asLong();

        // Two competing bids (note odd amount 100001.00 to verify exact BigDecimal remainder!)
        String prop1Json = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + fl1Tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Winner bid\",\"proposedBudget\":100001.00,\"estimatedDurationDays\":40}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long prop1Id = objectMapper.readTree(prop1Json).path("data").path("id").asLong();

        String prop2Json = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + fl2Tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Runner-up bid\",\"proposedBudget\":95000,\"estimatedDurationDays\":45}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long prop2Id = objectMapper.readTree(prop2Json).path("data").path("id").asLong();

        // Client accepts prop1
        String cJson = mockMvc.perform(put("/api/v1/proposals/" + prop1Id + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("ACTIVE"))
                .andExpect(jsonPath("$.data.signedByClient").value(true))
                .andExpect(jsonPath("$.data.signedByFreelancer").value(false))
                .andReturn().getResponse().getContentAsString();
        long contractId = objectMapper.readTree(cJson).path("data").path("id").asLong();

        // Verify double-accept / accepting competing bid blocked
        mockMvc.perform(put("/api/v1/proposals/" + prop2Id + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isConflict());

        // Competing proposal automatically marked REJECTED
        String prop2Status = jdbcTemplate.queryForObject("SELECT status FROM proposals WHERE id = ?", String.class, prop2Id);
        assertEquals("REJECTED", prop2Status);

        // Baseline & Budget locked automatically
        assertEquals(1, jdbcTemplate.queryForObject("SELECT COUNT(*) FROM project_baselines WHERE project_id = ?", Integer.class, projectId));
        assertEquals(1, jdbcTemplate.queryForObject("SELECT COUNT(*) FROM project_budgets WHERE project_id = ?", Integer.class, projectId));

        // 3 starter milestones sum EXACTLY to 100001.00
        BigDecimal msSum = jdbcTemplate.queryForObject(
                "SELECT SUM(budget) FROM project_milestones WHERE project_id = ?", BigDecimal.class, projectId);
        assertEquals(0, msSum.compareTo(new BigDecimal("100001.00")));
        assertEquals(3, jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM project_milestones WHERE project_id = ?", Integer.class, projectId));

        // Freelancer countersigns contract; stranger cannot access
        mockMvc.perform(get("/api/v1/contracts/" + contractId)
                        .header("Authorization", "Bearer " + strTok))
                .andExpect(status().isForbidden());

        mockMvc.perform(put("/api/v1/contracts/" + contractId + "/sign")
                        .header("Authorization", "Bearer " + fl1Tok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.signedByFreelancer").value(true));
    }
}
