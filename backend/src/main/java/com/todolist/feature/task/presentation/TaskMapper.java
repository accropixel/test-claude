package com.todolist.feature.task.presentation;

import com.todolist.feature.task.domain.Task;
import com.todolist.feature.task.presentation.TaskResponse.AuditResponse;

final class TaskMapper {

    private TaskMapper() {
    }

    static TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.id(), task.title(), task.done(), new AuditResponse(task.createdAt(), task.updatedAt()));
    }
}
