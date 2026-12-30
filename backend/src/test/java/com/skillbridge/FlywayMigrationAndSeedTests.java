package com.skillbridge;

import com.skillbridge.config.DevDataSeeder;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
class FlywayMigrationAndSeedTests {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void flywayCreatedAll53Tables() {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = CURRENT_SCHEMA() AND TABLE_NAME <> 'flyway_schema_history'",
                Integer.class
        );
        assertNotNull(count);
        assertEquals(53, count, "Expected all 53 V1 + V2 tables to be migrated by Flyway");
    }

    @Test
    void devDataSeederIsIdempotent() {
        DevDataSeeder seeder = new DevDataSeeder(jdbcTemplate, passwordEncoder);
        seeder.seedAll();

        Integer usersAfterFirst = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users", Integer.class);
        Integer projectsAfterFirst = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM projects", Integer.class);
        Integer baselinesAfterFirst = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM project_baselines", Integer.class);
        Integer budgetsAfterFirst = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM project_budgets", Integer.class);

        // Second run must add zero duplicate rows
        seeder.seedAll();

        assertEquals(usersAfterFirst, jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users", Integer.class));
        assertEquals(projectsAfterFirst, jdbcTemplate.queryForObject("SELECT COUNT(*) FROM projects", Integer.class));
        assertEquals(baselinesAfterFirst, jdbcTemplate.queryForObject("SELECT COUNT(*) FROM project_baselines", Integer.class));
        assertEquals(budgetsAfterFirst, jdbcTemplate.queryForObject("SELECT COUNT(*) FROM project_budgets", Integer.class));

        assertEquals(1, jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users WHERE email = 'hiring@apexlabs.com'", Integer.class));
        assertEquals(1, jdbcTemplate.queryForObject("SELECT COUNT(*) FROM users WHERE email = 'swaraj@example.com'", Integer.class));
        assertTrue(baselinesAfterFirst != null && baselinesAfterFirst >= 1);
        assertTrue(budgetsAfterFirst != null && budgetsAfterFirst >= 1);
    }
}
