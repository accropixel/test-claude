package com.todolist.application;

import java.util.UUID;

public class DeleteTask {

    private final TaskRepository repository;

    public DeleteTask(TaskRepository repository) {
        this.repository = repository;
    }

    public void execute(UUID id) {
        repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
        repository.deleteById(id);
    }
}
