package com.todolist.feature.task.infrastructure.config;

import com.todolist.feature.task.application.usecase.CreateTask;
import com.todolist.feature.task.application.usecase.DeleteTask;
import com.todolist.feature.task.application.usecase.ListTasks;
import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.application.usecase.ToggleTask;
import com.todolist.feature.task.application.usecase.UpdateTask;
import java.time.Clock;
import java.time.Duration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class UseCaseConfig {

    // La base garde la microseconde : une horloge plus fine romprait l'égalité après relecture.
    private static final Duration DATABASE_PRECISION = Duration.ofNanos(1_000);

    @Bean
    Clock clock() {
        return Clock.tick(Clock.systemUTC(), DATABASE_PRECISION);
    }

    @Bean
    CreateTask createTask(TaskRepository repository, Clock clock) {
        return new CreateTask(repository, clock);
    }

    @Bean
    ListTasks listTasks(TaskRepository repository) {
        return new ListTasks(repository);
    }

    @Bean
    ToggleTask toggleTask(TaskRepository repository, Clock clock) {
        return new ToggleTask(repository, clock);
    }

    @Bean
    UpdateTask updateTask(TaskRepository repository, Clock clock) {
        return new UpdateTask(repository, clock);
    }

    @Bean
    DeleteTask deleteTask(TaskRepository repository) {
        return new DeleteTask(repository);
    }
}
