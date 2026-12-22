package com.todolist.feature.task.presentation;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.linkTo;

import com.todolist.feature.task.application.usecase.CreateTask;
import com.todolist.feature.task.application.usecase.DeleteTask;
import com.todolist.feature.task.application.usecase.ListTasks;
import com.todolist.feature.task.application.usecase.ToggleTask;
import com.todolist.feature.task.application.usecase.UpdateTask;
import com.todolist.feature.task.application.usecase.UpdateTaskResult;
import com.todolist.feature.task.domain.exception.InvalidTaskException;
import com.todolist.feature.task.domain.Task;
import java.util.List;
import java.util.UUID;
import org.springframework.hateoas.EntityModel;
import org.springframework.hateoas.Link;
import org.springframework.hateoas.LinkRelation;
import org.springframework.hateoas.RepresentationModel;
import org.springframework.hateoas.mediatype.hal.HalModelBuilder;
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
    RepresentationModel<?> list() {
        List<EntityModel<TaskResponse>> tasks = listTasks.execute().stream().map(TaskController::toModel).toList();
        return HalModelBuilder.emptyHalModel()
                .embed(tasks, LinkRelation.of("tasks"))
                .link(linkTo(TaskController.class).withSelfRel())
                .build();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    EntityModel<TaskResponse> create(@RequestBody TaskRequest request) {
        return toModel(createTask.execute(request.title()));
    }

    @PutMapping("/{id}")
    RepresentationModel<?> update(@PathVariable UUID id, @RequestBody UpdateTaskRequest request) {
        if (request.audit() == null || request.audit().updatedAt() == null) {
            throw new InvalidTaskException("audit.updatedAt est requis");
        }
        UpdateTaskResult result = updateTask.execute(id, request.title(), request.audit().updatedAt());
        HalModelBuilder model = HalModelBuilder.halModelOf(TaskMapper.toResponse(result.task()))
                .link(selfLink(id));
        if (result.stale()) {
            model.embed(List.of(NotificationResponse.staleUpdate()), LinkRelation.of("notifications"));
        }
        return model.build();
    }

    @PatchMapping("/{id}/toggle")
    EntityModel<TaskResponse> toggle(@PathVariable UUID id) {
        return toModel(toggleTask.execute(id));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable UUID id) {
        deleteTask.execute(id);
    }

    private static EntityModel<TaskResponse> toModel(Task task) {
        return EntityModel.of(TaskMapper.toResponse(task), selfLink(task.id()));
    }

    private static Link selfLink(UUID id) {
        return linkTo(TaskController.class).slash(id).withSelfRel();
    }
}
