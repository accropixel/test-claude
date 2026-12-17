package com.todolist.presentation;

import com.todolist.application.CreateTask;
import com.todolist.application.DeleteTask;
import com.todolist.application.ListTasks;
import com.todolist.application.ToggleTask;
import com.todolist.application.UpdateTask;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tasks")
class TaskController {

    private final CreateTask createTask;
    private final ListTasks listTasks;
    private final ToggleTask toggleTask;
    private final UpdateTask updateTask;
    private final DeleteTask deleteTask;

    TaskController(CreateTask createTask, ListTasks listTasks, ToggleTask toggleTask,
                   UpdateTask updateTask, DeleteTask deleteTask) {
        this.createTask = createTask;
        this.listTasks = listTasks;
        this.toggleTask = toggleTask;
        this.updateTask = updateTask;
        this.deleteTask = deleteTask;
    }

    @GetMapping
    List<TaskResponse> list() {
        return listTasks.execute().stream().map(TaskResponse::from).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    TaskResponse create(@RequestBody TaskRequest request) {
        return TaskResponse.from(createTask.execute(request.title()));
    }

    @PutMapping("/{id}")
    TaskResponse update(@PathVariable UUID id, @RequestBody TaskRequest request) {
        return TaskResponse.from(updateTask.execute(id, request.title()));
    }

    @PatchMapping("/{id}/toggle")
    TaskResponse toggle(@PathVariable UUID id) {
        return TaskResponse.from(toggleTask.execute(id));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        deleteTask.execute(id);
    }
}
