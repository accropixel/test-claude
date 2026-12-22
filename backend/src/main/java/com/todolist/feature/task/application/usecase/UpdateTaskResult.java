package com.todolist.feature.task.application.usecase;

import com.todolist.feature.task.domain.Task;

public record UpdateTaskResult(Task task, boolean stale) {
}
