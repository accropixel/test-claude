package com.todolist.feature.task.infrastructure.persistence;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface TaskJpaRepository extends JpaRepository<TaskEntity, String> {

    List<TaskEntity> findAllByOrderByCreatedAtAsc();
}
