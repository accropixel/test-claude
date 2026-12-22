# Backend

Spring Boot 4.2, Java 21, Maven, H2 (fichier), Flyway.

## Structure
```
com.todolist
├── feature/task
│   ├── domain/            Task, exceptions (domain/exception)
│   ├── application/       cas d'usage (usecase) et ports (port)
│   ├── infrastructure/    persistence (JPA), config (UseCaseConfig)
│   └── presentation/      contrôleur, DTO, TaskExceptionHandler
└── shared/web             CORS (infrastructure), erreurs web (presentation)
```

## Points à connaître
- **Composition** : les cas d'usage n'ont pas d'annotation Spring. `UseCaseConfig` les construit avec des `@Bean` et leur injecte le dépôt (`JpaTaskRepository`) et l'horloge.
- **Horloge** : arrondie à la microseconde, précision de la base.
- **Erreurs** : un handler par feature plus `WebExceptionHandler` pour les erreurs génériques, tous en `ProblemDetail`.
- **Verrou optimiste** : `Task.version` correspond à `@Version`. Un `updatedAt` périmé donne un avertissement ; deux écritures simultanées donnent un 409.
- **Identifiants** : `UUID` natifs en base.
- **Migrations** (`db/migration`) : V1 table, V2 `updated_at`, V3 id en UUID, V4 version.

## Profils et configuration
- `dev` (par défaut) : console H2 active. `prod` (`SPRING_PROFILES_ACTIVE=prod`) : console coupée.
- Variables : `TODOLIST_DB_URL` (défaut `jdbc:h2:file:./data/todolist;AUTO_SERVER=TRUE`), `TODOLIST_DB_USER`, `TODOLIST_DB_PASSWORD`.
