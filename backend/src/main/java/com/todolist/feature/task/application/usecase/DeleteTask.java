package com.todolist.feature.task.application.usecase;

import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.domain.exception.TaskNotFoundException;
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
