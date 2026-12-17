package com.todolist.application;

import com.todolist.domain.Task;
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
