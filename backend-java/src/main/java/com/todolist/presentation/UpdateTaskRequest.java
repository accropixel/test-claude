package com.todolist.presentation;

import java.time.Instant;

record UpdateTaskRequest(String title, AuditRequest audit) {

    record AuditRequest(Instant updatedAt) {
    }
}
