package com.todolist.shared.web.infrastructure;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.core.env.Environment;
import org.springframework.test.context.TestPropertySource;

@DisplayName("Profiles (H2 console)")
class ProfilesTest {

    @Nested
    @SpringBootTest
    @ActiveProfiles("dev")
    @TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:profiledev")
    @DisplayName("dev")
    class Dev {
        @Autowired
        Environment env;

        @Test
        @DisplayName("[Read] the H2 console is enabled")
        void consoleIsEnabled() {
            assertEquals("true", env.getProperty("spring.h2.console.enabled"));
        }
    }

    @Nested
    @SpringBootTest
    @ActiveProfiles("prod")
    @TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:profileprod")
    @DisplayName("prod")
    class Prod {
        @Autowired
        Environment env;

        @Test
        @DisplayName("[Read] the H2 console is disabled")
        void consoleIsDisabled() {
            assertEquals("false", env.getProperty("spring.h2.console.enabled"));
        }
    }
}
