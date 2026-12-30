package com.skillbridge.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Idempotent development bootstrapper populating initial marketplace taxonomy,
 * demo Client/Freelancer accounts, and a sample active project with baseline/budget.
 * Admin account seeding is strictly opt-in via environment variable.
 */
@Slf4j
@Component
@Profile({"dev", "test"})
@ConditionalOnProperty(name = "skillbridge.seed.enabled", havingValue = "true")
@RequiredArgsConstructor
public class DevDataSeeder implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;

    @Value("${skillbridge.seed.admin-email:admin@skillbridge.dev}")
    private String adminEmail;

    @Value("${skillbridge.seed.admin-password:}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedAll();
    }

    @Transactional
    public void seedAll() {
        Integer existingCategories = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM categories", Integer.class);
        if (existingCategories == null || existingCategories == 0) {
            seedCategoriesAndSkills();
        }

        Long clientId = ensureUser("Marcus", "Vance", "hiring@apexlabs.com", "Password1", "CLIENT", true);
        Long freelancerId = ensureUser("Swaraj", "Gondchawar", "swaraj@example.com", "Password1", "FREELANCER", true);

        if (adminPassword != null && !adminPassword.isBlank()) {
            ensureUser("Super", "Admin", adminEmail.trim().toLowerCase(), adminPassword, "ADMIN", true);
            log.info("Seeded dev ADMIN operator account for {}", adminEmail);
        }

        ensureProfiles(clientId, freelancerId);
        ensureSampleProject(clientId, freelancerId);
        log.info("SkillBridge dev seed verified cleanly (clientId={}, freelancerId={})", clientId, freelancerId);
    }

    private void seedCategoriesAndSkills() {
        String[][] cats = {
                {"Full-Stack Web", "full-stack-web", "React, TypeScript, Spring Boot & Node.js applications"},
                {"Mobile Engineering", "mobile-engineering", "React Native, Expo, Android & iOS delivery"},
                {"AI & Machine Learning", "ai-machine-learning", "Spring AI, LLMs, RAG pipelines & analytics"},
                {"Cloud & DevOps", "cloud-devops", "Docker, Kubernetes, AWS & CI/CD automation"},
                {"UI/UX Design", "ui-ux-design", "Figma, design systems & user research"},
                {"Cybersecurity & QA", "cybersecurity-qa", "OWASP audits, automated testing & performance"}
        };
        for (String[] c : cats) {
            jdbcTemplate.update(
                    "INSERT INTO categories (name, slug, description, active) VALUES (?, ?, ?, TRUE)",
                    c[0], c[1], c[2]
            );
        }

        Long webCat = jdbcTemplate.queryForObject("SELECT id FROM categories WHERE slug = 'full-stack-web'", Long.class);
        Long mobCat = jdbcTemplate.queryForObject("SELECT id FROM categories WHERE slug = 'mobile-engineering'", Long.class);
        Long aiCat = jdbcTemplate.queryForObject("SELECT id FROM categories WHERE slug = 'ai-machine-learning'", Long.class);

        Object[][] skills = {
                {webCat, "React"}, {webCat, "TypeScript"}, {webCat, "Spring Boot"}, {webCat, "MySQL"},
                {mobCat, "React Native"}, {mobCat, "Expo"},
                {aiCat, "Spring AI"}, {aiCat, "RAG"}
        };
        for (Object[] s : skills) {
            jdbcTemplate.update("INSERT INTO skills (category_id, name, active) VALUES (?, ?, TRUE)", s[0], s[1]);
        }
    }

    private Long ensureUser(String first, String last, String email, String rawPass, String role, boolean verified) {
        var ids = jdbcTemplate.queryForList("SELECT id FROM users WHERE email = ?", Long.class, email);
        if (!ids.isEmpty()) {
            return ids.get(0);
        }
        String hash = passwordEncoder.encode(rawPass);
        jdbcTemplate.update(
                "INSERT INTO users (first_name, last_name, full_name, email, password_hash, role, account_status, " +
                        "email_verified, identity_verified, two_factor_enabled, onboarding_completed) " +
                        "VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?, ?, TRUE)",
                first, last, first + " " + last, email, hash, role,
                verified, verified, "ADMIN".equals(role)
        );
        return jdbcTemplate.queryForObject("SELECT id FROM users WHERE email = ?", Long.class, email);
    }

    private void ensureProfiles(Long clientId, Long freelancerId) {
        Integer clCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM client_profiles WHERE user_id = ?", Integer.class, clientId);
        if (clCount == null || clCount == 0) {
            jdbcTemplate.update(
                    "INSERT INTO client_profiles (user_id, company_name, company_description, industry, company_size, location, projects_posted_count) " +
                            "VALUES (?, 'Apex Financial Labs', 'Enterprise fintech product engineering group', 'FinTech', '50-200', 'Bengaluru, IN', 1)",
                    clientId
            );
        }

        Integer flCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM freelancer_profiles WHERE user_id = ?", Integer.class, freelancerId);
        if (flCount == null || flCount == 0) {
            jdbcTemplate.update(
                    "INSERT INTO freelancer_profiles (user_id, professional_title, headline, bio, hourly_rate, experience_years, availability, location, rating_average) " +
                            "VALUES (?, 'Lead Full-Stack Architect', 'Spring Boot + React + AI Systems', 'Specializing in scalable marketplaces and intelligent monitoring systems.', 85.00, 4, 'AVAILABLE', 'Pune, IN', 4.90)",
                    freelancerId
            );
        }
    }

    private void ensureSampleProject(Long clientId, Long freelancerId) {
        var existing = jdbcTemplate.queryForList(
                "SELECT id FROM projects WHERE title = 'SkillBridge AI Escrow Marketplace'", Long.class);
        Long projectId;
        if (existing.isEmpty()) {
            Long catId = jdbcTemplate.queryForObject("SELECT id FROM categories WHERE slug = 'full-stack-web'", Long.class);
            jdbcTemplate.update(
                    "INSERT INTO projects (client_id, freelancer_id, category_id, title, description, budget_min, budget_max, " +
                            "contract_model, currency, duration_label, experience_level, status, overall_progress, start_date, expected_end_date) " +
                            "VALUES (?, ?, ?, 'SkillBridge AI Escrow Marketplace', 'End-to-end freelancing platform with milestone escrow and project monitoring.', " +
                            "90000.00, 120000.00, 'FIXED_PRICE', 'INR', '40 Days', 'EXPERT', 'ACTIVE', 45, DATE '2026-11-01', DATE '2026-12-11')",
                    clientId, freelancerId, catId
            );
            projectId = jdbcTemplate.queryForObject(
                    "SELECT id FROM projects WHERE title = 'SkillBridge AI Escrow Marketplace'", Long.class);
        } else {
            projectId = existing.get(0);
        }

        Integer bl = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM project_baselines WHERE project_id = ?", Integer.class, projectId);
        if (bl == null || bl == 0) {
            jdbcTemplate.update(
                    "INSERT INTO project_baselines (project_id, original_description, agreed_scope, original_features_json, original_task_count, " +
                            "original_contract_amount, revised_contract_amount, original_milestones_json, start_date, original_deadline, revised_deadline, agreed_deliverables_json) " +
                            "VALUES (?, 'Original marketplace baseline', 'Core Auth, Marketplace, Monitoring, Payments', '[]', 15, 100000.00, 100000.00, '[]', " +
                            "DATE '2026-11-01', DATE '2026-12-11', DATE '2026-12-11', '[]')",
                    projectId
            );
        }
        Integer bg = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM project_budgets WHERE project_id = ?", Integer.class, projectId);
        if (bg == null || bg == 0) {
            jdbcTemplate.update(
                    "INSERT INTO project_budgets (project_id, original_contract_amount, funded_amount, released_amount, pending_amount, approved_additional_amount, revised_contract_amount) " +
                            "VALUES (?, 100000.00, 50000.00, 30000.00, 20000.00, 0.00, 100000.00)",
                    projectId
            );
        }
    }
}
