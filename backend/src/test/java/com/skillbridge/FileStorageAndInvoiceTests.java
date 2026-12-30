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
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FileStorageAndInvoiceTests {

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
    void multipartUploadSecurityDownloadAndHtmlInvoiceGenerationWorkEndToEnd() throws Exception {
        User cl = ensureUser("t23.cl@skillbridge.test", "Client", "TwentyThree", UserRole.CLIENT);
        User fl = ensureUser("t23.fl@skillbridge.test", "Dev", "TwentyThree", UserRole.FREELANCER);
        User outsider = ensureUser("t23.out@skillbridge.test", "Out", "TwentyThree", UserRole.CLIENT);
        User admin = ensureUser("t23.admin@skillbridge.test", "Admin", "TwentyThree", UserRole.ADMIN);

        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String outTok = jwtService.generateAccessToken(outsider);
        String adminTok = jwtService.generateAccessToken(admin);

        // Reject dangerous executable upload
        MockMultipartFile exe = new MockMultipartFile(
                "file", "malware.exe", "application/octet-stream", "MZ".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/v1/files/upload").file(exe)
                        .param("folder", "attachments")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isBadRequest());

        // Reject path traversal folder & download key
        MockMultipartFile pdf = new MockMultipartFile(
                "file", "resume-sample.pdf", "application/pdf", "%PDF-1.4 sample".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/v1/files/upload").file(pdf)
                        .param("folder", "../etc")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/v1/files/download")
                        .param("key", "../../etc/passwd")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isBadRequest());

        // Upload valid resume as Freelancer, then download safely with nosniff + attachment
        String upJson = mockMvc.perform(multipart("/api/v1/files/resume").file(pdf)
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.provider").value("LOCAL"))
                .andExpect(jsonPath("$.data.folder").value("resumes"))
                .andReturn().getResponse().getContentAsString();
        String storageKey = objectMapper.readTree(upJson).path("data").path("storageKey").asString();

        mockMvc.perform(get("/api/v1/files/download")
                        .param("key", storageKey)
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("Content-Disposition", org.hamcrest.Matchers.containsString("attachment;")))
                .andExpect(content().string("%PDF-1.4 sample"));

        // Non-admin cannot delete; admin can delete
        mockMvc.perform(delete("/api/v1/files").param("key", storageKey)
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/v1/files").param("key", storageKey)
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk());

        // Create project containing XSS probe in title + release milestone txn to test HTML-escaped invoice
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T23 <script>alert(1)</script> App\",\"description\":\"Invoices\",\"budgetMin\":40000,\"budgetMax\":60000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Go\",\"proposedBudget\":50000,\"estimatedDurationDays\":20}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        jdbcTemplate.update(
                "INSERT INTO project_transactions (project_id, payer_id, payee_id, txn_type, amount, status, reference_code) "
                        + "VALUES (?, ?, ?, 'MILESTONE_RELEASE', 10000.00, 'COMPLETED', 'TXN-T23-INV-001')",
                projectId, cl.getId(), fl.getId());
        long txnId = jdbcTemplate.queryForObject(
                "SELECT id FROM project_transactions WHERE reference_code = 'TXN-T23-INV-001'", Long.class);

        // Outsider blocked from invoice
        mockMvc.perform(get("/api/v1/invoices/transactions/" + txnId)
                        .header("Authorization", "Bearer " + outTok))
                .andExpect(status().isForbidden());

        // Client & Admin read invoice JSON with 10% platform fee -> 1000 fee, 9000 net
        mockMvc.perform(get("/api/v1/invoices/transactions/" + txnId)
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.grossAmount").value(10000.0))
                .andExpect(jsonPath("$.data.platformFee").value(1000.0))
                .andExpect(jsonPath("$.data.netAmount").value(9000.0));

        // HTML invoice escapes <script> tags (XSS-safe)
        String html = mockMvc.perform(get("/api/v1/invoices/transactions/" + txnId + "/download")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(header().string("Content-Disposition", org.hamcrest.Matchers.containsString("attachment; filename=\"INV-SB-")))
                .andReturn().getResponse().getContentAsString();
        assertTrue(html.contains("&lt;script&gt;alert(1)&lt;/script&gt;"));
        assertTrue(!html.contains("<script>alert(1)</script>"));
    }
}
