package com.todolist.feature.task.infrastructure.persistence;

import com.todolist.feature.task.domain.Task;

final class TaskEntityMapper {

    private TaskEntityMapper() {
    }

    static TaskEntity toEntity(Task task) {
        return new TaskEntity(task.id(), task.title(), task.done(), task.createdAt(), task.updatedAt(), task.version());
    }

    static Task toDomain(TaskEntity entity) {
        return Task.restore(
                entity.getId(), entity.getTitle(), entity.isDone(), entity.getCreatedAt(), entity.getUpdatedAt(), entity.getVersion());
    }
}
