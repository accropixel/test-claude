package com.todolist.application;

import com.todolist.domain.Task;
import java.util.UUID;

public class ToggleTask {

    private final TaskRepository repository;

    public ToggleTask(TaskRepository repository) {
        this.repository = repository;
    }

    public Task execute(UUID id) {
        Task task = repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
        return repository.save(task.toggle());
    }
}
