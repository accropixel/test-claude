package com.todolist.feature.task.application.usecase;

import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.domain.Task;
import java.util.List;

public class ListTasks {

    private final TaskRepository repository;

    public ListTasks(TaskRepository repository) {
        this.repository = repository;
    }

    public List<Task> execute() {
        return repository.findAll();
    }
}
