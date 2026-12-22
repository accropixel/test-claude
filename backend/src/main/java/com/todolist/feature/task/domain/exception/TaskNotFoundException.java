package com.todolist.feature.task.domain.exception;

import java.util.UUID;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(UUID id) {
        super("Tâche introuvable : " + id);
    }
}
