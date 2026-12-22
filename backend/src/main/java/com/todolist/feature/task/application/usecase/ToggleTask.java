package com.todolist.feature.task.application.usecase;

import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.domain.exception.TaskNotFoundException;
import com.todolist.feature.task.domain.Task;
import java.time.Clock;
import java.util.UUID;

public class ToggleTask {

    private final TaskRepository repository;
    private final Clock clock;

    public ToggleTask(TaskRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    public Task execute(UUID id) {
        Task task = repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
        return repository.save(task.toggle(clock.instant()));
    }
}
