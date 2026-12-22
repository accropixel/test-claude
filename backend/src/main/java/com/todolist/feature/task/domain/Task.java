package com.todolist.feature.task.domain;

import com.todolist.feature.task.domain.exception.InvalidTaskException;
import java.time.Instant;
import java.util.UUID;

public final class Task {

    public static final int MAX_TITLE_LENGTH = 200;

    private final UUID id;
    private final String title;
    private final boolean done;
    private final Instant createdAt;
    private final Instant updatedAt;

    private Task(UUID id, String title, boolean done, Instant createdAt, Instant updatedAt) {
        this.id = id;
        this.title = validate(title);
        this.done = done;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public static Task create(String title, Instant now) {
        return new Task(UUID.randomUUID(), title, false, now, now);
    }

    public static Task restore(UUID id, String title, boolean done, Instant createdAt, Instant updatedAt) {
        return new Task(id, title, done, createdAt, updatedAt);
    }

    public Task toggle(Instant now) {
        return new Task(id, title, !done, createdAt, now);
    }

    public Task rename(String newTitle, Instant now) {
        return new Task(id, newTitle, done, createdAt, now);
    }

    private static String validate(String title) {
        if (title == null || title.isBlank()) {
            throw new InvalidTaskException("Le titre ne peut pas être vide");
        }
        String trimmed = title.trim();
        if (trimmed.length() > MAX_TITLE_LENGTH) {
            throw new InvalidTaskException("Le titre dépasse " + MAX_TITLE_LENGTH + " caractères");
        }
        return trimmed;
    }

    public UUID id() {
        return id;
    }

    public String title() {
        return title;
    }

    public boolean done() {
        return done;
    }

    public Instant createdAt() {
        return createdAt;
    }

    public Instant updatedAt() {
        return updatedAt;
    }
}
