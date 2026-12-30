package com.skillbridge;

import com.skillbridge.entity.*;
import com.skillbridge.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class ProfileTaxonomyEntityTests {

    @Autowired private UserRepository userRepository;
    @Autowired private FreelancerProfileRepository freelancerProfileRepository;
    @Autowired private ClientProfileRepository clientProfileRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private SkillRepository skillRepository;
    @Autowired private FreelancerSkillRepository freelancerSkillRepository;
    @Autowired private PortfolioItemRepository portfolioItemRepository;

    @Test
    void profilesTaxonomySkillsAndPortfolioPersistCleanly() {
        Category cat = categoryRepository.save(Category.builder()
                .name("T6 AI Engineering").slug("t6-ai-eng").description("AI stack").build());
        Skill skill = skillRepository.save(Skill.builder()
                .category(cat).name("T6 Spring AI").build());

        User fl = userRepository.save(User.builder()
                .firstName("Meera").lastName("Kulkarni").fullName("Meera Kulkarni")
                .email("t6.fl@skillbridge.test").passwordHash("hash").role(UserRole.FREELANCER).build());
        User cl = userRepository.save(User.builder()
                .firstName("Rohan").lastName("Patil").fullName("Rohan Patil")
                .email("t6.cl@skillbridge.test").passwordHash("hash").role(UserRole.CLIENT).build());

        FreelancerProfile fp = freelancerProfileRepository.save(FreelancerProfile.builder()
                .user(fl).professionalTitle("AI Engineer").hourlyRate(new BigDecimal("95.00"))
                .experienceYears(5).location("Pune").build());
        ClientProfile cp = clientProfileRepository.save(ClientProfile.builder()
                .user(cl).companyName("NovaTech Pvt Ltd").industry("SaaS").build());

        freelancerSkillRepository.save(FreelancerSkill.builder()
                .freelancer(fl).skill(skill).experienceLevel(SkillLevel.EXPERT).yearsUsed(3).build());

        PortfolioItem item = portfolioItemRepository.save(PortfolioItem.builder()
                .freelancer(fl).title("LLM RAG Search").category("AI")
                .techStackJson("[\"Spring AI\",\"React\"]").build());

        assertTrue(freelancerProfileRepository.findByUserId(fl.getId()).isPresent());
        assertEquals(0, fp.getHourlyRate().compareTo(new BigDecimal("95.00")));
        assertEquals("NovaTech Pvt Ltd", clientProfileRepository.findByUserId(cl.getId()).orElseThrow().getCompanyName());
        assertEquals(1, freelancerSkillRepository.findByFreelancerId(fl.getId()).size());
        assertNotNull(item.getId());
        assertEquals(cp.getId(), clientProfileRepository.findByUserId(cl.getId()).orElseThrow().getId());
    }
}
