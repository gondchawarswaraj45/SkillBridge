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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DeliverableActivityApiTests {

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
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true)
                        .twoFactorEnabled(role == UserRole.ADMIN).build()));
    }

    @Test
    void immutableDeliverableVersionsApprovalLedgerAndActivityFeedWorkEndToEnd() throws Exception {
        User cl = ensureUser("t19.cl@skillbridge.test", "Client", "Nineteen", UserRole.CLIENT);
        User fl = ensureUser("t19.fl@skillbridge.test", "Dev", "Nineteen", UserRole.FREELANCER);
        User admin = ensureUser("t19.admin@skillbridge.test", "Admin", "Nineteen", UserRole.ADMIN);
        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String adminTok = jwtService.generateAccessToken(admin);

        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T19 Deliverables\",\"description\":\"Versioned artifacts\",\"budgetMin\":40000,\"budgetMax\":60000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Ready\",\"proposedBudget\":50000,\"estimatedDurationDays\":20}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Client cannot create deliverable (Freelancer only)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"moduleName\":\"Payment Module\",\"category\":\"SOURCE_CODE\",\"fileName\":\"pay-v1.zip\"}"))
                .andExpect(status().isForbidden());

        // Freelancer creates deliverable v1.0
        String d1Json = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"moduleName\":\"Payment Module\",\"category\":\"SOURCE_CODE\",\"versionNumber\":\"1.0\",\"fileName\":\"payment-v1.zip\",\"fileSize\":\"2.4 MB\",\"objectUrl\":\"https://files.skillbridge.test/payment-v1.zip\",\"changeDescription\":\"Initial gateway module\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.latestVersion").value("1.0"))
                .andExpect(jsonPath("$.data.versionCount").value(1))
                .andReturn().getResponse().getContentAsString();
        JsonNode d1Data = objectMapper.readTree(d1Json).path("data");
        long deliverableId = d1Data.path("id").asLong();
        long v1Id = d1Data.path("versions").get(0).path("id").asLong();

        // Duplicate version number rejected (immutable history)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + deliverableId + "/versions")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"versionNumber\":\"1.0\",\"fileName\":\"payment-v1-overwrite.zip\"}"))
                .andExpect(status().isConflict());

        // Freelancer appends v1.1
        String v11Json = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + deliverableId + "/versions")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"versionNumber\":\"1.1\",\"fileName\":\"payment-v1.1.zip\",\"fileSize\":\"2.6 MB\",\"objectUrl\":\"https://files.skillbridge.test/payment-v1.1.zip\",\"changeDescription\":\"Added webhook retries\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.versionCount").value(2))
                .andExpect(jsonPath("$.data.latestVersion").value("1.1"))
                .andReturn().getResponse().getContentAsString();
        long v11Id = objectMapper.readTree(v11Json).path("data").path("versions").get(0).path("id").asLong();

        // Freelancer cannot approve own deliverable
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + deliverableId + "/approve")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isForbidden());

        // Client requests revision on v1.1
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + deliverableId + "/review")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"REVISION_REQUESTED\",\"notes\":\"Add HMAC signature test\",\"versionId\":" + v11Id + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.latestApprovalStatus").value("REVISION_REQUESTED"));

        // Freelancer uploads v2.0 preserving v1.0 & v1.1
        String v2Json = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + deliverableId + "/versions")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"versionNumber\":\"2.0\",\"fileName\":\"payment-v2.zip\",\"fileSize\":\"2.9 MB\",\"objectUrl\":\"https://files.skillbridge.test/payment-v2.zip\",\"changeDescription\":\"HMAC verified\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.versionCount").value(3))
                .andReturn().getResponse().getContentAsString();
        long v2Id = objectMapper.readTree(v2Json).path("data").path("versions").get(0).path("id").asLong();

        // Client approves v2.0 via /approve (replaces skeleton route)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + deliverableId + "/approve")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"notes\":\"Accepted for production\",\"versionId\":" + v2Id + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.latestApprovalStatus").value("APPROVED"))
                .andExpect(jsonPath("$.data.versions[0].immutableLocked").value(true));

        // Approved version is permanently locked -> re-review returns 409
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + deliverableId + "/review")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"decision\":\"REVISION_REQUESTED\",\"notes\":\"Try changing approved\",\"versionId\":" + v2Id + "}"))
                .andExpect(status().isConflict());

        // Compare v1.0 vs v2.0
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/deliverables/" + deliverableId + "/compare")
                        .param("baseVersionId", String.valueOf(v1Id))
                        .param("targetVersionId", String.valueOf(v2Id))
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fileNameChanged").value(true))
                .andExpect(jsonPath("$.data.fileSizeChanged").value(true))
                .andExpect(jsonPath("$.data.objectUrlChanged").value(true));

        // Manual activity entry (Admin blocked; participant allowed)
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/activity")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activityKind\":\"DECISION\",\"summary\":\"Admin read-only check\"}"))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/activity")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"activityKind\":\"DECISION\",\"summary\":\"Deploy payment module after QA sign-off\"}"))
                .andExpect(status().isCreated());

        // Activity feed pagination & kind filtering (readable by Admin)
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/activity")
                        .param("kind", "DELIVERABLE_APPROVED")
                        .param("page", "0")
                        .param("size", "10")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1));

        // Approval ledger records both revision request and final approval
        String ledgerJson = mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/approvals")
                        .param("entityType", "DELIVERABLE_VERSION")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode ledger = objectMapper.readTree(ledgerJson).path("data");
        assertEquals(2, ledger.size());
        assertEquals("APPROVED", ledger.get(0).path("decision").asString());
        assertEquals("REVISION_REQUESTED", ledger.get(1).path("decision").asString());

        // Freelancer received notifications for both review events
        Integer notifs = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM project_notifications WHERE project_id = ? AND category = 'DELIVERABLE'",
                Integer.class, projectId);
        assertTrue(notifs != null && notifs == 2);
    }
}
