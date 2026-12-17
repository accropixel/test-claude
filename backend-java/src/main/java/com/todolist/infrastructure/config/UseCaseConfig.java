package com.todolist.infrastructure.config;

import com.todolist.application.CreateTask;
import com.todolist.application.DeleteTask;
import com.todolist.application.ListTasks;
import com.todolist.application.TaskRepository;
import com.todolist.application.ToggleTask;
import com.todolist.application.UpdateTask;
import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
class UseCaseConfig {

    @Bean
    Clock clock() {
        return Clock.systemUTC();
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
    ToggleTask toggleTask(TaskRepository repository) {
        return new ToggleTask(repository);
    }

    @Bean
    UpdateTask updateTask(TaskRepository repository) {
        return new UpdateTask(repository);
    }

    @Bean
    DeleteTask deleteTask(TaskRepository repository) {
        return new DeleteTask(repository);
    }
}
