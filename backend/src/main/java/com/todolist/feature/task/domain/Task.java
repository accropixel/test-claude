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
    // Numéro de version lu en base ; null tant que la tâche n'a jamais été enregistrée. Sert au verrou optimiste.
    private final Long version;

    private Task(UUID id, String title, boolean done, Instant createdAt, Instant updatedAt, Long version) {
        this.id = id;
        this.title = validate(title);
        this.done = done;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.version = version;
    }

    public static Task create(String title, Instant now) {
        return new Task(UUID.randomUUID(), title, false, now, now, null);
    }

    public static Task restore(UUID id, String title, boolean done, Instant createdAt, Instant updatedAt, Long version) {
        return new Task(id, title, done, createdAt, updatedAt, version);
    }

    public Task toggle(Instant now) {
        return new Task(id, title, !done, createdAt, now, version);
    }

    public Task rename(String newTitle, Instant now) {
        return new Task(id, newTitle, done, createdAt, now, version);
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

    public Long version() {
        return version;
    }
}
