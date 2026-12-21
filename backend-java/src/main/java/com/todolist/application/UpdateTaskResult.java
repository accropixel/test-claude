package com.todolist.application;

import com.todolist.domain.Task;

public record UpdateTaskResult(Task task, boolean stale) {
}
