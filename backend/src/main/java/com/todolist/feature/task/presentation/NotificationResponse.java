package com.todolist.feature.task.presentation;

record NotificationResponse(String code, String message) {

    static NotificationResponse staleUpdate() {
        return new NotificationResponse("STALE_UPDATE",
                "La tâche a été modifiée depuis votre dernière lecture, votre modification a écrasé la version précédente.");
    }
}
