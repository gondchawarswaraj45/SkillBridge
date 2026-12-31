package com.skillbridge;

import com.skillbridge.entity.*;
import com.skillbridge.integration.ai.RateLimitAdvisor;
import com.skillbridge.repository.*;
import com.skillbridge.security.JwtService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SemanticMatchingAndMeetingAiTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private FreelancerProfileRepository freelancerProfileRepo;
    @Autowired private SkillRepository skillRepo;
    @Autowired private FreelancerSkillRepository freelancerSkillRepo;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private RateLimitAdvisor rateLimitAdvisor;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true)
                        .twoFactorEnabled(role == UserRole.ADMIN).build()));
    }

    private Skill ensureSkill(String name) {
        return skillRepo.findByNameIgnoreCase(name).orElseGet(() ->
                skillRepo.save(Skill.builder().name(name).active(true).build()));
    }

    private void ensureProfileAndSkill(User u, String title, String bio, Skill... skills) {
        freelancerProfileRepo.findByUserId(u.getId()).orElseGet(() ->
                freelancerProfileRepo.save(FreelancerProfile.builder()
                        .user(u).professionalTitle(title).bio(bio)
                        .hourlyRate(new BigDecimal("1200")).experienceYears(4).build()));
        for (Skill s : skills) {
            freelancerSkillRepo.findByFreelancerIdAndSkillId(u.getId(), s.getId()).orElseGet(() ->
                    freelancerSkillRepo.save(FreelancerSkill.builder()
                            .freelancer(u).skill(s).experienceLevel(SkillLevel.EXPERT).yearsUsed(3).build()));
        }
    }

    @Test
    void semanticMatchingRanksBestTalentAndMeetingAiSummaryFeedsTaskConversion() throws Exception {
        User cl = ensureUser("t26.cl@skillbridge.test", "Client", "TwentySix", UserRole.CLIENT);
        User javaDev = ensureUser("t26.java@skillbridge.test", "Aarav", "Backend", UserRole.FREELANCER);
        User figmaDes = ensureUser("t26.ui@skillbridge.test", "Mira", "Designer", UserRole.FREELANCER);
        User admin = ensureUser("t26.admin@skillbridge.test", "Admin", "TwentySix", UserRole.ADMIN);
        rateLimitAdvisor.resetForUser(cl.getId());

        Skill spring = ensureSkill("SpringBootT26");
        Skill mysql = ensureSkill("MySQLT26");
        Skill figma = ensureSkill("FigmaT26");

        ensureProfileAndSkill(javaDev, "Spring Boot Microservices Engineer",
                "Builds secure escrow APIs with Java, Spring Boot, MySQL, and JWT authentication", spring, mysql);
        ensureProfileAndSkill(figmaDes, "Brand & Figma UI Designer",
                "Designs marketing posters, typography systems, and wireframes in Figma", figma);

        String clTok = jwtService.generateAccessToken(cl);
        String javaTok = jwtService.generateAccessToken(javaDev);
        String adminTok = jwtService.generateAccessToken(admin);

        // Only Admin can reindex vector store
        mockMvc.perform(post("/api/v1/ai/matching/reindex")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/ai/matching/reindex")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.embeddingProvider").value("LOCAL_HASHING_256D"));

        // Semantic search ranks Java/Spring Boot dev above Figma designer
        String searchJson = mockMvc.perform(post("/api/v1/ai/matching/search")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"query\":\"Need Spring Boot Java backend engineer for escrow MySQL API\",\"requiredSkills\":[\"SpringBootT26\",\"MySQLT26\"],\"topK\":5}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode matches = objectMapper.readTree(searchJson).path("data");
        assertTrue(matches.size() >= 2);
        assertEquals(javaDev.getId().longValue(), matches.get(0).path("freelancerUserId").asLong());
        assertEquals(2, matches.get(0).path("matchedSkills").size());
        assertTrue(matches.get(0).path("matchScore").asInt() > matches.get(1).path("matchScore").asInt());

        // Create OPEN project -> visible in freelancer semantic recommendations
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Spring Boot Escrow Backend\",\"description\":\"MySQL REST JWT API platform\",\"budgetMin\":50000,\"budgetMax\":80000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        mockMvc.perform(get("/api/v1/ai/matching/freelancers/me/projects")
                        .header("Authorization", "Bearer " + javaTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].projectId").isNumber());

        // Accept proposal & schedule meeting for AI summary test
        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + javaTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Ready\",\"proposedBudget\":65000,\"estimatedDurationDays\":25}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        String mJson = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/meetings")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Architecture Sync\",\"scheduledAt\":\"" + Instant.now().plusSeconds(3600) + "\"}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long meetingId = objectMapper.readTree(mJson).path("data").path("id").asLong();

        // Generate AI meeting summary from transcript
        String transcript = "We reviewed the escrow schema and milestone payouts.\n"
                + "Decision: Payment Gateway Integration must be completed before Order Management.\n"
                + "Action: Aarav Backend: Complete payment integration.\n"
                + "Action: Client: Provide sandbox credentials.\n"
                + "When should production cutover happen?";

        String sumJson = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/meetings/" + meetingId + "/ai-summary")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"transcriptText\":" + objectMapper.writeValueAsString(transcript) + "}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.savedSummary.decisions.length()").value(1))
                .andExpect(jsonPath("$.data.reviewableActionItems.length()").value(2))
                .andExpect(jsonPath("$.data.unresolvedQuestions.length()").value(1))
                .andExpect(jsonPath("$.data.meta.prediction").value(true))
                .andReturn().getResponse().getContentAsString();

        assertTrue(sumJson.contains("Complete payment integration"));

        // Convert AI-extracted action item #0 directly into a tracked project task
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/meetings/" + meetingId + "/summary/convert-task")
                        .header("Authorization", "Bearer " + javaTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"actionItemIndex\":0}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("Complete payment integration."));
    }
}
