package com.todolist.feature.task.presentation;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

// Jeu simple : cas nominaux seulement, contrôleur → cas d'usage → H2.
// Même organisation que TaskApiTest ; [Notification] et [Error] sont dans le jeu complet.
@Tag("smoke")
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:smoke")
@DisplayName("TaskController smoke")
class TaskSmokeTest {

    @Autowired
    MockMvc mvc;

    @Nested
    @DisplayName("[Create] create a task")
    class Create {
        @Test
        @DisplayName("[Call] POST /api/tasks returns 201")
        void call() throws Exception {
            mvc.perform(json("{\"title\":\"écrire\"}")).andExpect(status().isCreated());
        }

        @Test
        @DisplayName("[Response] has the title, done=false and an audit")
        void response() throws Exception {
            mvc.perform(json("{\"title\":\"écrire\"}"))
                    .andExpect(jsonPath("$.title").value("écrire"))
                    .andExpect(jsonPath("$.done").value(false))
                    .andExpect(jsonPath("$.audit.createdAt").exists());
        }
    }

    @Nested
    @DisplayName("[Read] get list of task")
    class Read {
        @Test
        @DisplayName("[Call] GET /api/tasks returns 200")
        void call() throws Exception {
            mvc.perform(get("/api/tasks")).andExpect(status().isOk());
        }

        @Test
        @DisplayName("[Response] lists the tasks in _embedded.tasks")
        void response() throws Exception {
            String id = id(createTask());
            mvc.perform(get("/api/tasks")).andExpect(jsonPath("$._embedded.tasks[?(@.id == '%s')]", id).exists());
        }
    }

    @Nested
    @DisplayName("[Update] rename a task")
    class Rename {
        @Test
        @DisplayName("[Call] PUT /api/tasks/{id} returns 200")
        void call() throws Exception {
            String task = createTask();
            mvc.perform(put("/api/tasks/" + id(task)).contentType(MediaType.APPLICATION_JSON)
                    .content(TaskApiTest.updateBody("renommé", updatedAt(task)))).andExpect(status().isOk());
        }

        @Test
        @DisplayName("[Response] has the new title")
        void response() throws Exception {
            String task = createTask();
            mvc.perform(put("/api/tasks/" + id(task)).contentType(MediaType.APPLICATION_JSON)
                    .content(TaskApiTest.updateBody("renommé", updatedAt(task))))
                    .andExpect(jsonPath("$.title").value("renommé"));
        }
    }

    @Nested
    @DisplayName("[Update] toggle a task")
    class Toggle {
        @Test
        @DisplayName("[Call] PATCH /api/tasks/{id}/toggle returns 200")
        void call() throws Exception {
            mvc.perform(patch("/api/tasks/" + id(createTask()) + "/toggle")).andExpect(status().isOk());
        }

        @Test
        @DisplayName("[Response] has done=true")
        void response() throws Exception {
            mvc.perform(patch("/api/tasks/" + id(createTask()) + "/toggle"))
                    .andExpect(jsonPath("$.done").value(true));
        }
    }

    @Nested
    @DisplayName("[Delete] delete a task")
    class Remove {
        @Test
        @DisplayName("[Call] DELETE /api/tasks/{id} returns 204")
        void call() throws Exception {
            mvc.perform(delete("/api/tasks/" + id(createTask()))).andExpect(status().isNoContent());
        }

        @Test
        @DisplayName("[Response] the task is no longer listed")
        void response() throws Exception {
            String id = id(createTask());
            mvc.perform(delete("/api/tasks/" + id));
            mvc.perform(get("/api/tasks")).andExpect(jsonPath("$._embedded.tasks[?(@.id == '%s')]", id).doesNotExist());
        }
    }

    private org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder json(String body) {
        return post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private String createTask() throws Exception {
        return mvc.perform(json("{\"title\":\"x\"}")).andReturn().getResponse().getContentAsString();
    }

    private static String id(String task) {
        return JsonPath.read(task, "$.id");
    }

    private static String updatedAt(String task) {
        return JsonPath.read(task, "$.audit.updatedAt");
    }
}
