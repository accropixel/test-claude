# Contexte : backend

API REST de la todolist. Voir `../CONTEXT.md` pour la vue d'ensemble et `../GLOSSARY.md` pour le vocabulaire.

## Stack
Spring Boot 4.2, Java 21, Maven (`./mvnw`), Spring Data JPA, Flyway, H2 en fichier, ArchUnit (tests).

## Architecture (package `com.todolist`)
La dépendance va toujours vers l'intérieur : `presentation` et `infrastructure` → `application` → `domain`.

| Package | Rôle |
|---|---|
| `domain` | `Task` immuable avec ses règles (titre non vide, 200 caractères max), `InvalidTaskException`. Aucun framework. |
| `application` | Un cas d'usage par classe (`CreateTask`, `ListTasks`, `ToggleTask`, `UpdateTask`, `DeleteTask`), port `TaskRepository`, `TaskNotFoundException`. Aucun framework. |
| `infrastructure` | `persistence/` (entité JPA, mapper, adaptateur du port), `config/` (déclaration des cas d'usage en beans, CORS). |
| `presentation` | `TaskController`, DTO `TaskRequest` et `TaskResponse`, `ApiExceptionHandler`. N'importe pas `infrastructure`. |

Règle vérifiée par `src/test/java/com/todolist/ArchitectureTest.java`.

## API
`GET` et `POST /api/tasks`, `PUT` et `DELETE /api/tasks/{id}`, `PATCH /api/tasks/{id}/toggle`. Titre invalide : 400. Tâche inconnue : 404.

## Base de données
- Fichier H2 `data/todolist` (relatif au dossier de travail, donc lancer depuis `backend-java/`). Dans IntelliJ, régler le Working directory sur `$MODULE_WORKING_DIR$`.
- Identifiants `sa`, mot de passe vide, fixés dans `application.properties`. Sans cela, la base est créée avec un utilisateur vide.
- `AUTO_SERVER=TRUE` permet de s'y connecter pendant que l'application tourne. Console web : http://localhost:8080/h2-console.
- Schéma géré par Flyway (`src/main/resources/db/migration`). Hibernate est en `validate` : toute évolution passe par une nouvelle migration.

## Commandes
- Lancer : `./mvnw spring-boot:run` (port 8080)
- Tester : `./mvnw test` (les tests utilisent H2 en mémoire)
