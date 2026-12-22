package com.todolist.feature.task.application.port;

import java.util.UUID;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(UUID id) {
        super("Tâche introuvable : " + id);
    }
}
