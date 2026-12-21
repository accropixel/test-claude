package com.todolist.infrastructure.persistence;

import com.todolist.application.TaskRepository;
import com.todolist.domain.Task;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.stereotype.Repository;

@Repository
class JpaTaskRepository implements TaskRepository {

    private final TaskJpaRepository jpa;

    JpaTaskRepository(TaskJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public Task save(Task task) {
        return toDomain(jpa.save(toEntity(task)));
    }

    @Override
    public Optional<Task> findById(UUID id) {
        return jpa.findById(id.toString()).map(JpaTaskRepository::toDomain);
    }

    @Override
    public List<Task> findAll() {
        return jpa.findAllByOrderByCreatedAtAsc().stream().map(JpaTaskRepository::toDomain).toList();
    }

    @Override
    public void deleteById(UUID id) {
        jpa.deleteById(id.toString());
    }

    private static TaskEntity toEntity(Task task) {
        return new TaskEntity(task.id(), task.title(), task.done(), task.createdAt(), task.updatedAt());
    }

    private static Task  toDomain(TaskEntity entity) {
        return Task.restore(entity.getId(), entity.getTitle(), entity.isDone(), entity.getCreatedAt(), entity.getUpdatedAt());
    }
}
