package com.todolist.feature.task.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.todolist.feature.task.domain.exception.InvalidTaskException;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class TaskTest {

    private static final Instant NOW = Instant.parse("2026-01-01T00:00:00Z");
    private static final Instant LATER = Instant.parse("2026-01-02T00:00:00Z");

    @Test
    void newTaskIsNotDoneAndTitleIsTrimmed() {
        Task task = Task.create("  acheter du pain ", NOW);
        assertEquals("acheter du pain", task.title());
        assertFalse(task.done());
        assertEquals(NOW, task.createdAt());
        assertEquals(NOW, task.updatedAt());
    }

    @Test
    void blankTitleIsRejected() {
        assertThrows(InvalidTaskException.class, () -> Task.create("  ", NOW));
    }

    @Test
    void tooLongTitleIsRejected() {
        assertThrows(InvalidTaskException.class, () -> Task.create("a".repeat(201), NOW));
    }

    @Test
    void toggleFlipsStatusWithoutMutating() {
        Task task = Task.create("x", NOW);
        assertTrue(task.toggle(LATER).done());
        assertFalse(task.done());
    }

    @Test
    void toggleAndRenameBumpUpdatedAtOnly() {
        Task task = Task.create("x", NOW);
        assertEquals(LATER, task.toggle(LATER).updatedAt());
        assertEquals(LATER, task.rename("y", LATER).updatedAt());
        assertEquals(NOW, task.rename("y", LATER).createdAt());
    }
}
