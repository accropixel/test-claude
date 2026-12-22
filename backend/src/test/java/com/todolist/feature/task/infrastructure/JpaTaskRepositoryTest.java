package com.todolist.feature.task.infrastructure;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.domain.Task;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.test.context.TestPropertySource;

@DataJpaTest(includeFilters = @org.springframework.context.annotation.ComponentScan.Filter(
        org.springframework.stereotype.Repository.class))
@TestPropertySource(properties = "spring.datasource.url=jdbc:h2:mem:persistence")
class JpaTaskRepositoryTest {

    @Autowired
    TaskRepository repository;

    @Test
    void savedTaskIsRestoredWithItsAudit() {
        Task task = Task.create("persister", Instant.parse("2026-01-01T00:00:00Z"));
        repository.save(task);

        Task found = repository.findById(task.id()).orElseThrow();
        assertEquals("persister", found.title());
        assertEquals(task.createdAt(), found.createdAt());
        assertEquals(task.updatedAt(), found.updatedAt());
    }

    @Test
    void findAllIsOrderedByCreationDate() {
        Task second = Task.create("b", Instant.parse("2026-01-02T00:00:00Z"));
        Task first = Task.create("a", Instant.parse("2026-01-01T00:00:00Z"));
        repository.save(second);
        repository.save(first);

        var titles = repository.findAll().stream().map(Task::title).toList();
        assertTrue(titles.indexOf("a") < titles.indexOf("b"));
    }

    @Test
    void deleteRemovesTheTask() {
        Task task = repository.save(Task.create("x", Instant.now()));
        repository.deleteById(task.id());
        assertTrue(repository.findById(task.id()).isEmpty());
    }
}
