package com.todolist.feature.task.presentation;

import static org.hamcrest.Matchers.matchesPattern;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.todolist.feature.task.domain.exception.TaskNotFoundException;
import com.todolist.feature.task.domain.exception.InvalidTaskException;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.web.bind.annotation.ExceptionHandler;

// Jeu complet de l'API, organisé comme task.gateway.spec.ts : route, puis [Call] [Response] [Notification] [Error].
// Inventaire des erreurs partagé avec le frontend : contract/api-errors.json (tests lancés depuis backend/).
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:api")
@DisplayName("TaskController")
class TaskApiTest {

    private static final java.io.File CONTRACT = Path.of("../contract/api-errors.json").toFile();

    private static final String ISO_INSTANT = "^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?Z$";
    private static final String UNKNOWN = UUID.randomUUID().toString();
    private static final String STALE_DATE = "2020-01-01T00:00:00Z";
    private static final String CREATED_TITLE_TOO_LONG = "{\"title\":\"" + "a".repeat(201) + "\"}";

    // Exceptions métier gérées par TaskExceptionHandler et statut HTTP attendu.
    private static final Map<Class<? extends Exception>, Integer> HANDLED = Map.of(
            TaskNotFoundException.class, 404,
            InvalidTaskException.class, 400);

    @Autowired
    MockMvc mvc;

    @Nested
    @DisplayName("[Create] create a task")
    class CreateTask {

        @Nested
        @DisplayName("[Call]")
        class Call {
            @Test
            @DisplayName("POST /api/tasks with a title returns 201")
            void returns201() throws Exception {
                mvc.perform(json(post("/api/tasks"), "{\"title\":\"écrire\"}")).andExpect(status().isCreated());
            }
        }

        @Nested
        @DisplayName("[Response]")
        class Response {
            @Test
            @DisplayName("has a trimmed title, done=false, an ISO audit and a self link")
            void format() throws Exception {
                mvc.perform(json(post("/api/tasks"), "{\"title\":\"  écrire \"}"))
                        .andExpect(jsonPath("$.id").isString())
                        .andExpect(jsonPath("$.title").value("écrire"))
                        .andExpect(jsonPath("$.done").value(false))
                        .andExpect(jsonPath("$.audit.createdAt").value(matchesPattern(ISO_INSTANT)))
                        .andExpect(jsonPath("$.audit.updatedAt").value(matchesPattern(ISO_INSTANT)))
                        .andExpect(jsonPath("$.createdAt").doesNotExist())
                        .andExpect(jsonPath("$._links.self.href").exists());
            }
        }

        @Nested
        @DisplayName("[Notification]")
        class Notification {
            @Test
            @DisplayName("does not notify")
            void noNotification() throws Exception {
                mvc.perform(json(post("/api/tasks"), "{\"title\":\"x\"}"))
                        .andExpect(jsonPath("$._embedded").doesNotExist());
            }
        }

        @Nested
        @DisplayName("[Error]")
        class Error {
            @ParameterizedTest(name = "error {2} when {0}")
            @MethodSource("com.todolist.feature.task.presentation.TaskApiTest#createErrors")
            void errors(String cause, String body, int expected) throws Exception {
                expectError(mvc.perform(json(post("/api/tasks"), body)), expected);
            }
        }
    }

    @Nested
    @DisplayName("[Read] get list of task")
    class ListTasks {

        @Nested
        @DisplayName("[Call]")
        class Call {
            @Test
            @DisplayName("GET /api/tasks returns 200")
            void returns200() throws Exception {
                mvc.perform(get("/api/tasks")).andExpect(status().isOk());
            }
        }

        @Nested
        @DisplayName("[Response]")
        class Response {
            @Test
            @DisplayName("is HAL: tasks in _embedded.tasks, self links, nested audit")
            void hal() throws Exception {
                String id = JsonPath.read(createTask("lister"), "$.id");
                mvc.perform(get("/api/tasks"))
                        .andExpect(jsonPath("$._embedded.tasks[?(@.id == '%s')]", id).exists())
                        .andExpect(jsonPath("$._embedded.tasks[0].audit.createdAt").exists())
                        .andExpect(jsonPath("$._embedded.tasks[0]._links.self.href").exists())
                        .andExpect(jsonPath("$._links.self.href").exists());
            }
        }

        @Nested
        @DisplayName("[Notification]")
        class Notification {
            @Test
            @DisplayName("does not notify")
            void noNotification() throws Exception {
                mvc.perform(get("/api/tasks")).andExpect(jsonPath("$._embedded.notifications").doesNotExist());
            }
        }
    }

    @Nested
    @DisplayName("[Update] rename a task")
    class Rename {

        @Nested
        @DisplayName("[Call]")
        class Call {
            @Test
            @DisplayName("PUT /api/tasks/{id} with a title and the audit date returns 200")
            void returns200() throws Exception {
                String task = createTask("avant");
                mvc.perform(json(put("/api/tasks/" + id(task)), updateBody("après", updatedAt(task))))
                        .andExpect(status().isOk());
            }
        }

        @Nested
        @DisplayName("[Response]")
        class Response {
            @Test
            @DisplayName("returns the renamed task with a self link")
            void renamed() throws Exception {
                String task = createTask("avant");
                mvc.perform(json(put("/api/tasks/" + id(task)), updateBody("après", updatedAt(task))))
                        .andExpect(jsonPath("$.title").value("après"))
                        .andExpect(jsonPath("$._links.self.href").exists());
            }
        }

        @Nested
        @DisplayName("[Notification]")
        class Notification {
            @Test
            @DisplayName("does not notify when the audit date is current")
            void current() throws Exception {
                String task = createTask("avant");
                mvc.perform(json(put("/api/tasks/" + id(task)), updateBody("après", updatedAt(task))))
                        .andExpect(jsonPath("$._embedded.notifications").doesNotExist());
            }

            @Test
            @DisplayName("applies the update and notifies STALE_UPDATE when the audit date differs")
            void stale() throws Exception {
                String task = createTask("avant");
                mvc.perform(json(put("/api/tasks/" + id(task)), updateBody("après", STALE_DATE)))
                        .andExpect(status().isOk())
                        .andExpect(jsonPath("$.title").value("après"))
                        .andExpect(jsonPath("$._embedded.notifications.length()").value(1))
                        .andExpect(jsonPath("$._embedded.notifications[0].code").value("STALE_UPDATE"))
                        .andExpect(jsonPath("$._embedded.notifications[0].message").isNotEmpty());
            }
        }

        @Nested
        @DisplayName("[Error]")
        class Error {
            @ParameterizedTest(name = "error {2} when {0}")
            @MethodSource("com.todolist.feature.task.presentation.TaskApiTest#updateErrors")
            void errors(String cause, String body, int expected) throws Exception {
                String path = "/api/tasks/" + (cause.contains("unknown") ? UNKNOWN
                        : cause.contains("id is not a UUID") ? "pas-un-uuid" : id(createTask("existante")));
                expectError(mvc.perform(json(put(path), body)), expected);
            }
        }
    }

    @Nested
    @DisplayName("[Update] toggle a task")
    class Toggle {

        @Nested
        @DisplayName("[Call]")
        class Call {
            @Test
            @DisplayName("PATCH /api/tasks/{id}/toggle returns 200")
            void returns200() throws Exception {
                mvc.perform(patch("/api/tasks/" + id(createTask("cocher")) + "/toggle")).andExpect(status().isOk());
            }
        }

        @Nested
        @DisplayName("[Response]")
        class Response {
            @Test
            @DisplayName("flips done in both directions and keeps createdAt")
            void flips() throws Exception {
                String created = createTask("cocher");
                String id = id(created);
                mvc.perform(patch("/api/tasks/" + id + "/toggle"))
                        .andExpect(jsonPath("$.done").value(true))
                        .andExpect(jsonPath("$.audit.createdAt").value((String) JsonPath.read(created, "$.audit.createdAt")));
                mvc.perform(patch("/api/tasks/" + id + "/toggle")).andExpect(jsonPath("$.done").value(false));
            }
        }

        @Nested
        @DisplayName("[Notification]")
        class Notification {
            @Test
            @DisplayName("does not notify")
            void noNotification() throws Exception {
                mvc.perform(patch("/api/tasks/" + id(createTask("x")) + "/toggle"))
                        .andExpect(jsonPath("$._embedded").doesNotExist());
            }
        }

        @Nested
        @DisplayName("[Error]")
        class Error {
            @ParameterizedTest(name = "error {2} when {0}")
            @MethodSource("com.todolist.feature.task.presentation.TaskApiTest#idErrors")
            void errors(String cause, String id, int expected) throws Exception {
                expectError(mvc.perform(patch("/api/tasks/" + id + "/toggle")), expected);
            }
        }
    }

    @Nested
    @DisplayName("[Delete] delete a task")
    class DeleteTask {

        @Nested
        @DisplayName("[Call]")
        class Call {
            @Test
            @DisplayName("DELETE /api/tasks/{id} returns 204")
            void returns204() throws Exception {
                mvc.perform(delete("/api/tasks/" + id(createTask("supprimer")))).andExpect(status().isNoContent());
            }
        }

        @Nested
        @DisplayName("[Response]")
        class Response {
            @Test
            @DisplayName("has no body and the task is no longer listed")
            void removed() throws Exception {
                String id = id(createTask("supprimer"));
                mvc.perform(delete("/api/tasks/" + id)).andExpect(content().string(""));
                mvc.perform(get("/api/tasks")).andExpect(jsonPath("$._embedded.tasks[?(@.id == '%s')]", id).doesNotExist());
            }
        }

        @Nested
        @DisplayName("[Notification]")
        class Notification {
            @Test
            @DisplayName("does not notify")
            void noNotification() throws Exception {
                mvc.perform(delete("/api/tasks/" + id(createTask("x")))).andExpect(content().string(""));
            }
        }

        @Nested
        @DisplayName("[Error]")
        class Error {
            @ParameterizedTest(name = "error {2} when {0}")
            @MethodSource("com.todolist.feature.task.presentation.TaskApiTest#idErrors")
            void errors(String cause, String id, int expected) throws Exception {
                expectError(mvc.perform(delete("/api/tasks/" + id)), expected);
            }
        }
    }

    @Test
    @DisplayName("every exception handled by TaskExceptionHandler has an error case")
    void everyHandledExceptionIsInTheInventory() {
        Set<Class<?>> handled = Arrays.stream(TaskExceptionHandler.class.getDeclaredMethods())
                .map(m -> m.getAnnotation(ExceptionHandler.class))
                .filter(a -> a != null)
                .flatMap(a -> Arrays.stream(a.value()))
                .collect(Collectors.toSet());
        assertEquals(HANDLED.keySet(), handled);

        Set<Integer> testedStatuses = Stream.of(createErrors(), updateErrors(), idErrors())
                .flatMap(s -> s)
                .map(a -> (Integer) a.get()[2])
                .collect(Collectors.toSet());
        assertTrue(testedStatuses.containsAll(HANDLED.values()));
    }

    @Test
    @DisplayName("every known API error of the contract has an error case, except 500 and 409 (TaskConflictApiTest)")
    void coversTheSharedContract() throws Exception {
        Map<String, Stream<Arguments>> tested = Map.of(
                "list", Stream.<Arguments>empty(),
                "create", createErrors(),
                "update", updateErrors(),
                "toggle", idErrors(),
                "remove", idErrors());
        for (var route : tested.entrySet()) {
            Set<Integer> expected = JsonPath.<java.util.List<Integer>>read(CONTRACT, "$." + route.getKey())
                    .stream().filter(status -> status != 500 && status != 409).collect(Collectors.toSet());
            Set<Integer> covered = route.getValue().map(a -> (Integer) a.get()[2]).collect(Collectors.toSet());
            assertEquals(expected, covered, route.getKey());
        }
    }

    // Arguments : cause, corps (ou id), statut attendu. Toute erreur est un ProblemDetail (RFC 9457).
    static Stream<Arguments> createErrors() {
        return Stream.of(
                Arguments.of("the title is blank", "{\"title\":\" \"}", 400),
                Arguments.of("the title is missing", "{}", 400),
                Arguments.of("the title is over 200 characters", CREATED_TITLE_TOO_LONG, 400),
                Arguments.of("the JSON is malformed", "{", 400));
    }

    static Stream<Arguments> updateErrors() {
        String date = "\"audit\":{\"updatedAt\":\"2026-01-01T00:00:00Z\"}";
        return Stream.of(
                Arguments.of("the task is unknown", "{\"title\":\"x\"," + date + "}", 404),
                Arguments.of("the id is not a UUID", "{\"title\":\"x\"," + date + "}", 400),
                Arguments.of("the title is blank", "{\"title\":\" \"," + date + "}", 400),
                Arguments.of("the audit is missing", "{\"title\":\"x\"}", 400),
                Arguments.of("the audit date is missing", "{\"title\":\"x\",\"audit\":{}}", 400),
                Arguments.of("the audit date is invalid", "{\"title\":\"x\",\"audit\":{\"updatedAt\":\"hier\"}}", 400));
    }

    static Stream<Arguments> idErrors() {
        return Stream.of(
                Arguments.of("the task is unknown", UNKNOWN, 404),
                Arguments.of("the id is not a UUID", "pas-un-uuid", 400));
    }

    private static void expectError(ResultActions result, int expected) throws Exception {
        result.andExpect(status().is(expected))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.status").value(expected))
                .andExpect(jsonPath("$.detail").isNotEmpty());
    }

    private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String body) {
        return request.contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private String createTask(String title) throws Exception {
        return mvc.perform(json(post("/api/tasks"), "{\"title\":\"" + title + "\"}"))
                .andReturn().getResponse().getContentAsString();
    }

    private static String id(String task) {
        return JsonPath.read(task, "$.id");
    }

    private static String updatedAt(String task) {
        return JsonPath.read(task, "$.audit.updatedAt");
    }

    static String updateBody(String title, String updatedAt) {
        return "{\"title\":\"" + title + "\",\"audit\":{\"updatedAt\":\"" + updatedAt + "\"}}";
    }
}
