package com.todolist.feature.task.presentation;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.domain.Task;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

// Erreur 409 du contrat (contract/api-errors.json) : deux écritures simultanées, simulées par un dépôt qui refuse l'écriture.
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:conflict")
@DisplayName("TaskController [Error] write conflict")
class TaskConflictApiTest {

    private static final Task TASK = Task.restore(java.util.UUID.randomUUID(), "x", false,
            Instant.parse("2026-01-01T00:00:00Z"), Instant.parse("2026-01-01T00:00:00Z"), 0L);

    @Autowired
    MockMvc mvc;

    @MockitoBean
    TaskRepository repository;

    @BeforeEach
    void concurrentWriteHappens() {
        when(repository.findById(TASK.id())).thenReturn(Optional.of(TASK));
        when(repository.save(any())).thenThrow(new OptimisticLockingFailureException("stale"));
    }

    @Test
    @DisplayName("error 409 when toggling a task modified in parallel")
    void toggle() throws Exception {
        mvc.perform(patch("/api/tasks/" + TASK.id() + "/toggle")).andExpect(status().isConflict())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.detail").isNotEmpty());
    }

    @Test
    @DisplayName("error 409 when renaming a task modified in parallel")
    void rename() throws Exception {
        mvc.perform(put("/api/tasks/" + TASK.id()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"y\",\"audit\":{\"updatedAt\":\"2026-01-01T00:00:00Z\"}}"))
                .andExpect(status().isConflict());
    }
}
