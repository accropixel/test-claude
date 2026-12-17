# Contexte : backend-nestjs

API REST de la todolist, équivalent de `backend-java` (même contrat d'API, même architecture). Voir `../CONTEXT.md` et `../GLOSSARY.md`.

## Stack
NestJS 11, TypeScript strict, npm, TypeORM, SQLite fichier (`better-sqlite3`), Jest + Supertest, dependency-cruiser.

## Architecture (`src/`)
La dépendance va toujours vers l'intérieur : `presentation` et `infrastructure` → `application` → `domain`.

| Dossier | Rôle |
|---|---|
| `domain` | `Task` immuable avec ses règles (titre non vide, 200 caractères max), `InvalidTaskException`. Aucun framework. |
| `application` | Un cas d'usage par classe (`CreateTask`, `ListTasks`, `ToggleTask`, `UpdateTask`, `DeleteTask`), port `TaskRepository`, `TaskNotFoundException`. Aucun framework, aucun `@Injectable`. |
| `infrastructure` | `persistence/` (entité TypeORM, migration, adaptateur du port), `config/task.module.ts` (cas d'usage déclarés en `useFactory`, token `TASK_REPOSITORY`). |
| `presentation` | `TaskController`, `TaskRequest`, `TaskResponse`, `ApiExceptionFilter`. N'importe pas `infrastructure`. |

`app.module.ts`, `main.ts` et `configure.ts` (CORS, filtre d'exceptions) sont la racine de composition. Règle vérifiée par `npm run test:arch` (`.dependency-cruiser.js`).

## API
Identique à `backend-java` : `GET` et `POST /api/tasks`, `PUT` et `DELETE /api/tasks/:id`, `PATCH /api/tasks/:id/toggle`. Titre invalide ou id non UUID : 400. Tâche inconnue : 404. Erreurs : `{ "message": "..." }`. CORS vers `http://localhost:4200`.

## Base de données
- Fichier SQLite `data/todolist.db` (relatif au dossier de travail), surchargeable par `DB_PATH`.
- Schéma géré par migrations TypeORM (`infrastructure/persistence/migrations`), `synchronize` désactivé : toute évolution passe par une nouvelle migration (le nom de classe doit finir par un timestamp).

## Commandes
- Lancer : `npm run start:dev` (port 8080, ou `PORT`). Même port que `backend-java` : n'en lancer qu'un à la fois.
- Tester : `npm test` (Jest, e2e sur SQLite en mémoire, puis règle d'architecture).
