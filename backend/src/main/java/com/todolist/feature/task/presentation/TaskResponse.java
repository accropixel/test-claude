package com.todolist.feature.task.presentation;

import java.time.Instant;
import java.util.UUID;

record TaskResponse(UUID id, String title, boolean done, AuditResponse audit) {

    record AuditResponse(Instant createdAt, Instant updatedAt) {
    }
}
