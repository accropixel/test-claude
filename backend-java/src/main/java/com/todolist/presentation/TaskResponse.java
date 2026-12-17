package com.todolist.presentation;

import com.todolist.domain.Task;
import java.time.Instant;
import java.util.UUID;

record TaskResponse(UUID id, String title, boolean done, Instant createdAt) {

    static TaskResponse from(Task task) {
        return new TaskResponse(task.id(), task.title(), task.done(), task.createdAt());
    }
}
