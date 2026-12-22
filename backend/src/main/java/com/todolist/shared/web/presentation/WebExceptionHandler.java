package com.todolist.shared.web.presentation;

import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

// Erreurs web génériques (JSON mal formé, id non-UUID, validation…) renvoyées en ProblemDetail (RFC 9457).
@RestControllerAdvice
class WebExceptionHandler extends ResponseEntityExceptionHandler {
}
