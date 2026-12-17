package com.todolist.domain;

import java.time.Instant;
import java.util.UUID;

public final class Task {

    public static final int MAX_TITLE_LENGTH = 200;

    private final UUID id;
    private final String title;
    private final boolean done;
    private final Instant createdAt;

    private Task(UUID id, String title, boolean done, Instant createdAt) {
        this.id = id;
        this.title = validate(title);
        this.done = done;
        this.createdAt = createdAt;
    }

    public static Task create(String title, Instant now) {
        return new Task(UUID.randomUUID(), title, false, now);
    }

    public static Task restore(UUID id, String title, boolean done, Instant createdAt) {
        return new Task(id, title, done, createdAt);
    }

    public Task toggle() {
        return new Task(id, title, !done, createdAt);
    }

    public Task rename(String newTitle) {
        return new Task(id, newTitle, done, createdAt);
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
}
