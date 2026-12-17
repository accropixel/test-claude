package com.todolist.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import org.junit.jupiter.api.Test;

class TaskTest {

    private static final Instant NOW = Instant.parse("2026-01-01T00:00:00Z");

    @Test
    void newTaskIsNotDoneAndTitleIsTrimmed() {
        Task task = Task.create("  acheter du pain ", NOW);
        assertEquals("acheter du pain", task.title());
        assertFalse(task.done());
        assertEquals(NOW, task.createdAt());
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
        assertTrue(task.toggle().done());
        assertFalse(task.done());
    }
}
