package com.todolist.shared.web.infrastructure;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:web")
@DisplayName("WebConfig (CORS)")
class WebConfigTest {

    @Autowired
    MockMvc mvc;

    @Nested
    @DisplayName("[Read] call the API from the frontend origin")
    class FrontendOrigin {

        @Tag("smoke")
        @Test
        @DisplayName("[Response] allows http://localhost:4200")
        void allowed() throws Exception {
            mvc.perform(get("/api/tasks").header("Origin", "http://localhost:4200"))
                    .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4200"));
        }

        @Test
        @DisplayName("[Error] error 403 when the origin is not allowed")
        void refused() throws Exception {
            mvc.perform(get("/api/tasks").header("Origin", "http://autre.example"))
                    .andExpect(status().isForbidden());
        }
    }
}
