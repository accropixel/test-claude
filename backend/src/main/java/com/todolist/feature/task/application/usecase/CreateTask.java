package com.todolist.feature.task.application.usecase;

import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.domain.Task;
import java.time.Clock;

public class CreateTask {

    private final TaskRepository repository;
    private final Clock clock;

    public CreateTask(TaskRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    public Task execute(String title) {
        return repository.save(Task.create(title, clock.instant()));
    }
}
