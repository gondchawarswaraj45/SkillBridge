package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import com.skillbridge.integration.ai.RateLimitAdvisor;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AiStructuredToolsTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private RateLimitAdvisor rateLimitAdvisor;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true).build()));
    }

    @Test
    void allSixStructuredAiToolsReturnTypedJsonWithFallbackAndPredictionFlags() throws Exception {
        User u = ensureUser("t25.user@skillbridge.test", "Tool", "Tester", UserRole.FREELANCER);
        rateLimitAdvisor.resetForUser(u.getId());
        String tok = jwtService.generateAccessToken(u);

        // 1. Resume Analyzer
        mockMvc.perform(post("/api/v1/ai/tools/resume-analyze")
                        .header("Authorization", "Bearer " + tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"resumeText\":\"Experience: Java Spring Boot React TypeScript MySQL Docker. Improved API latency by 42%. Skills, Projects, Education.\",\"targetRole\":\"Full-Stack Engineer\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.atsScore").isNumber())
                .andExpect(jsonPath("$.data.detectedSkills.length()").isNumber())
                .andExpect(jsonPath("$.data.meta.prediction").value(true))
                .andExpect(jsonPath("$.data.meta.fallbackUsed").value(true));

        // 2. Project Scope Generator
        mockMvc.perform(post("/api/v1/ai/tools/project-scope")
                        .header("Authorization", "Bearer " + tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ideaDescription\":\"AI freelancing marketplace with escrow milestones and monitoring\",\"targetTimelineDays\":40}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.suggestedMilestones.length()").value(3))
                .andExpect(jsonPath("$.data.meta.prediction").value(true));

        // 3. Proposal Draft Assistant
        mockMvc.perform(post("/api/v1/ai/tools/proposal-draft")
                        .header("Authorization", "Bearer " + tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectTitle\":\"Escrow Dashboard\",\"projectDescription\":\"React + Spring Boot\",\"freelancerSkills\":[\"React\",\"Spring Boot\"],\"proposedBudget\":65000,\"estimatedDurationDays\":28}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.coverLetter").isString())
                .andExpect(jsonPath("$.data.talkingPoints.length()").value(3));

        // 4. Budget Estimator
        mockMvc.perform(post("/api/v1/ai/tools/budget-estimate")
                        .header("Authorization", "Bearer " + tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectTitle\":\"Analytics Portal\",\"scopeDescription\":\"Charts, RBAC, exports\",\"complexity\":\"HIGH\",\"experienceLevel\":\"EXPERT\",\"currency\":\"INR\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.recommendedEstimate").value(162000.0))
                .andExpect(jsonPath("$.data.breakdown.length()").value(4));

        // 5. Career Roadmap Coach
        mockMvc.perform(post("/api/v1/ai/tools/career-roadmap")
                        .header("Authorization", "Bearer " + tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"currentRole\":\"Java Developer\",\"currentSkills\":[\"Spring Boot\"],\"goalRole\":\"Cloud Architect\",\"weeklyHours\":12}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.phases.length()").value(3))
                .andExpect(jsonPath("$.data.skillGaps").isArray());

        // 6. Scam Risk Checker
        mockMvc.perform(post("/api/v1/ai/tools/scam-check")
                        .header("Authorization", "Bearer " + tok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"textContent\":\"Message me on telegram and send security deposit via gift card\",\"sourceType\":\"MESSAGE\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.severity").value("CRITICAL"))
                .andExpect(jsonPath("$.data.safeToProceed").value(false))
                .andExpect(jsonPath("$.data.riskScore").value(100));
    }
}
