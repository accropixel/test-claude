package com.todolist.feature.task.application.usecase;

import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.application.port.TaskNotFoundException;
import com.todolist.feature.task.domain.Task;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

public class UpdateTask {

    private final TaskRepository repository;
    private final Clock clock;

    public UpdateTask(TaskRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    // Les clients JavaScript n'ont que la précision à la milliseconde.
    public UpdateTaskResult execute(UUID id, String title, Instant expectedUpdatedAt) {
        Task task = repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
        boolean stale = !task.updatedAt().truncatedTo(ChronoUnit.MILLIS)
                .equals(expectedUpdatedAt.truncatedTo(ChronoUnit.MILLIS));
        return new UpdateTaskResult(repository.save(task.rename(title, clock.instant())), stale);
    }
}
