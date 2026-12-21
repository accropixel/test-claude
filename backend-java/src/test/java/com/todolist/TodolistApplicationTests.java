package com.todolist;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:test")
class TodolistApplicationTests {

    @Autowired
    MockMvc mvc;

    @Test
    void taskLifecycle() throws Exception {
        String body = mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"écrire\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.done").value(false))
                .andExpect(jsonPath("$._links.self.href").exists())
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(body, "$.id");

        mvc.perform(patch("/api/tasks/" + id + "/toggle"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.done").value(true));

        mvc.perform(get("/api/tasks")).andExpect(status().isOk()).andExpect(jsonPath("$._embedded.tasks[?(@.id == '%s')]", id).exists());

        mvc.perform(delete("/api/tasks/" + id)).andExpect(status().isNoContent());
        mvc.perform(delete("/api/tasks/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void blankTitleReturns400() throws Exception {
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content("{\"title\":\" \"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void emptyListIsHalWithEmbeddedTasks() throws Exception {
        mvc.perform(get("/api/tasks"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$._embedded.tasks").isArray())
                .andExpect(jsonPath("$._links.self.href").exists());
    }

    @Test
    void updateWithCurrentUpdatedAtHasNoNotification() throws Exception {
        String task = createTask("avant");
        String id = JsonPath.read(task, "$.id");
        String updatedAt = JsonPath.read(task, "$.audit.updatedAt");

        mvc.perform(put("/api/tasks/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(updateBody("après", updatedAt)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("après"))
                .andExpect(jsonPath("$._embedded.notifications").doesNotExist());
    }

    @Test
    void updateWithDifferentUpdatedAtAppliesAndNotifies() throws Exception {
        String id = JsonPath.read(createTask("avant"), "$.id");

        mvc.perform(put("/api/tasks/" + id).contentType(MediaType.APPLICATION_JSON)
                        .content(updateBody("après", "2020-01-01T00:00:00Z")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("après"))
                .andExpect(jsonPath("$._embedded.notifications[0].code").value("STALE_UPDATE"));
    }

    @Test
    void updateWithoutAuditReturns400() throws Exception {
        String id = JsonPath.read(createTask("avant"), "$.id");

        mvc.perform(put("/api/tasks/" + id).contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"x\"}"))
                .andExpect(status().isBadRequest());
    }

    private String createTask(String title) throws Exception {
        return mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"" + title + "\"}"))
                .andReturn().getResponse().getContentAsString();
    }

    private static String updateBody(String title, String updatedAt) {
        return "{\"title\":\"" + title + "\",\"audit\":{\"updatedAt\":\"" + updatedAt + "\"}}";
    }
}
