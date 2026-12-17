package com.todolist.infrastructure.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "task")
class TaskEntity {

    @Id
    @Column(length = 36)
    private String id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false)
    private boolean done;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected TaskEntity() {
    }

    TaskEntity(UUID id, String title, boolean done, Instant createdAt) {
        this.id = id.toString();
        this.title = title;
        this.done = done;
        this.createdAt = createdAt;
    }

    UUID getId() {
        return UUID.fromString(id);
    }

    String getTitle() {
        return title;
    }

    boolean isDone() {
        return done;
    }

    Instant getCreatedAt() {
        return createdAt;
    }
}
