package com.todolist.feature.task.presentation;

import com.todolist.feature.task.domain.exception.InvalidTaskException;
import com.todolist.feature.task.domain.exception.TaskNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

// Erreurs propres à la feature task ; les erreurs web génériques sont dans shared/web/presentation.
@RestControllerAdvice
class TaskExceptionHandler {

    @ExceptionHandler(TaskNotFoundException.class)
    ProblemDetail notFound(TaskNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(InvalidTaskException.class)
    ProblemDetail invalid(InvalidTaskException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, e.getMessage());
    }
}
