package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import com.skillbridge.exception.UnauthorizedException;
import com.skillbridge.repository.AuditLogRepository;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.JwtService;
import com.skillbridge.security.RefreshTokenService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CheckpointOneSecurityTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private AuditLogRepository auditLogRepository;
    @Autowired private JdbcTemplate jdbcTemplate;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private RefreshTokenService refreshTokenService;

    private User ownerClient;
    private User otherClient;
    private User assignedFreelancer;
    private User adminUser;
    private Long projectId;

    @BeforeEach
    void setup() {
        ownerClient = getOrCreateUser("cp1.owner@skillbridge.test", "Owner", "Client", UserRole.CLIENT);
        otherClient = getOrCreateUser("cp1.other@skillbridge.test", "Other", "Client", UserRole.CLIENT);
        assignedFreelancer = getOrCreateUser("cp1.fl@skillbridge.test", "Assigned", "Dev", UserRole.FREELANCER);
        adminUser = getOrCreateUser("cp1.admin@skillbridge.test", "Root", "Admin", UserRole.ADMIN);

        var ids = jdbcTemplate.queryForList(
                "SELECT id FROM projects WHERE title = 'CP1 Security Project'", Long.class);
        if (ids.isEmpty()) {
            jdbcTemplate.update(
                    "INSERT INTO projects (client_id, freelancer_id, title, description, status) VALUES (?, ?, 'CP1 Security Project', 'Test', 'ACTIVE')",
                    ownerClient.getId(), assignedFreelancer.getId()
            );
            projectId = jdbcTemplate.queryForObject(
                    "SELECT id FROM projects WHERE title = 'CP1 Security Project'", Long.class);
        } else {
            projectId = ids.get(0);
        }
    }

    private User getOrCreateUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first)
                        .lastName(last)
                        .fullName(first + " " + last)
                        .email(email)
                        .passwordHash(passwordEncoder.encode("StrongPass1"))
                        .role(role)
                        .accountStatus(AccountStatus.ACTIVE)
                        .emailVerified(true)
                        .twoFactorEnabled(role == UserRole.ADMIN)
                        .build()));
    }

    @Test
    void healthRemainsPublicAndMonitoringRequiresAuth() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void projectAccessEvaluatorPreventsHeaderSpoofingAndEnforcesRbac() throws Exception {
        String ownerToken = jwtService.generateAccessToken(ownerClient);
        String otherToken = jwtService.generateAccessToken(otherClient);
        String flToken = jwtService.generateAccessToken(assignedFreelancer);
        String adminToken = jwtService.generateAccessToken(adminUser);

        // Unrelated client blocked
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());

        // Seed a real feature so the live FeatureController approves it cleanly
        Long featureId = jdbcTemplate.queryForList(
                "SELECT id FROM project_features WHERE project_id = ? AND title = 'CP1 Feature'", Long.class, projectId
        ).stream().findFirst().orElseGet(() -> {
            jdbcTemplate.update(
                    "INSERT INTO project_features (project_id, title, category, status) VALUES (?, 'CP1 Feature', 'Core', 'UNDER_REVIEW')",
                    projectId);
            return jdbcTemplate.queryForObject(
                    "SELECT id FROM project_features WHERE project_id = ? AND title = 'CP1 Feature'", Long.class, projectId);
        });

        // Freelancer CANNOT spoof X-User-Role: CLIENT to approve own feature
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features/" + featureId + "/approve")
                        .header("Authorization", "Bearer " + flToken)
                        .header("X-User-Role", "CLIENT"))
                .andExpect(status().isForbidden());

        // Owning client CAN approve feature
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/features/" + featureId + "/approve")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"));

        // Admin has read-only oversight (can GET monitoring, CANNOT create change requests)
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/projects/" + projectId + "/change-requests")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Scope add\",\"category\":\"ADDITIONAL_FEATURE\",\"description\":\"Admin must be blocked\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void refreshReuseRevocationCommitsOutsideTestTransaction() {
        User u = getOrCreateUser("cp1.reuse@skillbridge.test", "Reuse", "User", UserRole.CLIENT);
        String t1 = refreshTokenService.issueToken(u);
        var rotated = refreshTokenService.rotate(t1);

        // Reusing t1 throws UnauthorizedException AND must commit revocation of rotated token
        assertThrows(UnauthorizedException.class, () -> refreshTokenService.rotate(t1));
        assertThrows(UnauthorizedException.class, () -> refreshTokenService.rotate(rotated.newRefreshToken()));
    }

    @Test
    void authServiceWritesAuditLogOnRegister() throws Exception {
        long before = auditLogRepository.count();
        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Audit Tester\",\"email\":\"cp1.audit@skillbridge.test\",\"password\":\"StrongPass1\",\"role\":\"FREELANCER\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));

        assertTrue(auditLogRepository.count() > before);
    }
}
