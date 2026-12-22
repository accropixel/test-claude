package com.todolist.feature.task.application;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.todolist.feature.task.domain.exception.TaskNotFoundException;
import com.todolist.feature.task.application.usecase.CreateTask;
import com.todolist.feature.task.application.usecase.DeleteTask;
import com.todolist.feature.task.application.usecase.ListTasks;
import com.todolist.feature.task.application.usecase.ToggleTask;
import com.todolist.feature.task.application.usecase.UpdateTask;
import com.todolist.feature.task.application.usecase.UpdateTaskResult;
import com.todolist.feature.task.domain.exception.InvalidTaskException;
import com.todolist.feature.task.domain.Task;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class UseCasesTest {

    private static final Instant NOW = Instant.parse("2026-01-02T00:00:00.123456Z");
    private final Clock clock = Clock.fixed(NOW, ZoneOffset.UTC);
    private final InMemoryTaskRepository repository = new InMemoryTaskRepository();
    private final CreateTask create = new CreateTask(repository, clock);
    private final UpdateTask update = new UpdateTask(repository, clock);

    @Test
    void createStoresTheTaskWithTheClockAsAudit() {
        Task task = create.execute("écrire");
        assertEquals(task, repository.findById(task.id()).orElseThrow());
        assertEquals(NOW, task.createdAt());
        assertEquals(NOW, task.updatedAt());
    }

    @Test
    void createRejectsAnInvalidTitleWithoutStoring() {
        assertThrows(InvalidTaskException.class, () -> create.execute(" "));
        assertTrue(new ListTasks(repository).execute().isEmpty());
    }

    @Test
    void toggleAndDeleteFailOnUnknownTask() {
        UUID unknown = UUID.randomUUID();
        assertThrows(TaskNotFoundException.class, () -> new ToggleTask(repository, clock).execute(unknown));
        assertThrows(TaskNotFoundException.class, () -> new DeleteTask(repository).execute(unknown));
    }

    @Test
    void toggleFlipsTheStatus() {
        Task task = create.execute("x");
        assertTrue(new ToggleTask(repository, clock).execute(task.id()).done());
    }

    @Test
    void updateIsNotStaleWhenTheExpectedDateMatchesAtMillisecondPrecision() {
        Task task = create.execute("avant");
        UpdateTaskResult result = update.execute(task.id(), "après", NOW.minusNanos(456_000));
        assertFalse(result.stale());
        assertEquals("après", result.task().title());
    }

    @Test
    void updateIsStaleButStillAppliedWhenTheExpectedDateDiffers() {
        Task task = create.execute("avant");
        UpdateTaskResult result = update.execute(task.id(), "après", Instant.parse("2020-01-01T00:00:00Z"));
        assertTrue(result.stale());
        assertEquals("après", repository.findById(task.id()).orElseThrow().title());
    }

    @Test
    void updateFailsOnUnknownTask() {
        assertThrows(TaskNotFoundException.class, () -> update.execute(UUID.randomUUID(), "x", NOW));
    }

    @Test
    void listReturnsEveryTask() {
        create.execute("a");
        create.execute("b");
        assertEquals(2, new ListTasks(repository).execute().size());
    }
}
