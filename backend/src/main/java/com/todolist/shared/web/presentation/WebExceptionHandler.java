package com.todolist.shared.web.presentation;

import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

// Erreurs web génériques (JSON mal formé, id non-UUID, conflit d'écriture…) renvoyées en ProblemDetail (RFC 9457).
@RestControllerAdvice
class WebExceptionHandler extends ResponseEntityExceptionHandler {

    // Deux écritures simultanées sur la même ressource : la seconde est refusée par le verrou optimiste.
    @ExceptionHandler(OptimisticLockingFailureException.class)
    ProblemDetail conflict() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "La ressource a été modifiée en parallèle, rechargez puis réessayez");
    }
}
