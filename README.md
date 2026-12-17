# Todolist

Monorepo en clean architecture (domain, application, infrastructure, presentation) ; voir `GLOSSARY.md` pour le vocabulaire.

- `backend-java/` : Spring Boot 4, Java 21, Maven, H2 fichier, Flyway.
  - `cd backend-java && ./mvnw spring-boot:run` (API sur http://localhost:8080/api/tasks)
  - `./mvnw test` (JUnit, ArchUnit vérifie la règle de dépendance)
- `backend-nestjs/` : NestJS 11, TypeScript, TypeORM, SQLite fichier. Même API que `backend-java` (port 8080 : un seul backend à la fois).
  - `cd backend-nestjs && npm install && npm run start:dev`
  - `npm test` (Jest, dependency-cruiser vérifie la règle de dépendance)
- `frontend/` : Angular, composants standalone, signals.
  - `cd frontend && npm start` (http://localhost:4200)
  - `npm test`, `npm run lint` (ESLint vérifie la règle de dépendance)
