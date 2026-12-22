package com.todolist.feature.task.infrastructure.persistence;

import com.todolist.feature.task.application.port.TaskRepository;
import com.todolist.feature.task.domain.Task;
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
        return TaskEntityMapper.toDomain(jpa.save(TaskEntityMapper.toEntity(task)));
    }

    @Override
    public Optional<Task> findById(UUID id) {
        return jpa.findById(id.toString()).map(TaskEntityMapper::toDomain);
    }

    @Override
    public List<Task> findAll() {
        return jpa.findAllByOrderByCreatedAtAsc().stream().map(TaskEntityMapper::toDomain).toList();
    }

    @Override
    public void deleteById(UUID id) {
        jpa.deleteById(id.toString());
    }
}
