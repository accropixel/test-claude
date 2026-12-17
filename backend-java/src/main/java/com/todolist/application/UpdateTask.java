package com.todolist.application;

import com.todolist.domain.Task;
import java.util.UUID;

public class UpdateTask {

    private final TaskRepository repository;

    public UpdateTask(TaskRepository repository) {
        this.repository = repository;
    }

    public Task execute(UUID id, String title) {
        Task task = repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
        return repository.save(task.rename(title));
    }
}
