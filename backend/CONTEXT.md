# Contexte : backend

API REST de la todolist. Voir `../CONTEXT.md` pour la vue d'ensemble et `../GLOSSARY.md` pour le vocabulaire.

## Stack
Spring Boot 4.2, Java 21, Maven (`./mvnw`), Spring Data JPA, Flyway, H2 en fichier, ArchUnit (tests).

## Architecture (package `com.todolist`)
La dépendance va toujours vers l'intérieur : `presentation` et `infrastructure` → `application` → `domain`.

| Package | Rôle |
|---|---|
| `domain` | `Task` immuable avec ses règles (titre non vide, 200 caractères max, `version` pour le verrou optimiste), exceptions dans `domain/exception/` (`InvalidTaskException`, `TaskNotFoundException`). Aucun framework. |
| `application` | Un cas d'usage par classe (`CreateTask`, `ListTasks`, `ToggleTask`, `UpdateTask`, `DeleteTask`), port `TaskRepository`. Aucun framework. |
| `infrastructure` | `persistence/` (entité JPA, mapper, adaptateur du port), `config/` (déclaration des cas d'usage en beans, CORS). |
| `presentation` | `TaskController`, DTO `TaskRequest` et `TaskResponse`, `TaskExceptionHandler` (erreurs de la feature). N'importe pas `infrastructure`. |
| `shared/web` | `WebExceptionHandler` (erreurs HTTP génériques et conflit de version 409), CORS. |

Règle vérifiée par `src/test/java/com/todolist/ArchitectureTest.java`.

## API
`GET` et `POST /api/tasks`, `PUT` et `DELETE /api/tasks/{id}`, `PATCH /api/tasks/{id}/toggle`. Erreurs au format `ProblemDetail` : titre ou id invalide 400, tâche inconnue 404, écriture concurrente (verrou optimiste) 409. Inventaire partagé avec le frontend : `../contract/api-errors.json`. Documentation : Swagger UI `/swagger-ui.html`, `/v3/api-docs` ; santé : `/actuator/health`.

## Base de données
- Fichier H2 `data/todolist` (relatif au dossier de travail, donc lancer depuis `backend/`). Dans IntelliJ, régler le Working directory sur `$MODULE_WORKING_DIR$`.
- URL, utilisateur et mot de passe viennent de `TODOLIST_DB_URL`, `TODOLIST_DB_USER`, `TODOLIST_DB_PASSWORD`, avec des valeurs par défaut (`sa`, mot de passe vide) dans `application.properties`.
- `AUTO_SERVER=TRUE` permet de s'y connecter pendant que l'application tourne. Console web http://localhost:8080/h2-console, active seulement avec le profil `dev` (profil par défaut) ; désactivée en `prod`.
- Schéma géré par Flyway (`src/main/resources/db/migration`). Hibernate est en `validate` : toute évolution passe par une nouvelle migration.

## Commandes
- Lancer : `./mvnw spring-boot:run` (port 8080)
- Tester : `./mvnw test` (les tests utilisent H2 en mémoire)
