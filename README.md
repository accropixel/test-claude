# Todolist

Monorepo en clean architecture organisée par feature ; voir `GLOSSARY.md` pour le vocabulaire.

- `backend/` : Spring Boot 4, Java 21, Maven, H2 fichier, Flyway.
  - `cd backend && ./mvnw spring-boot:run` (API sur http://localhost:8080/api/tasks, Swagger UI sur http://localhost:8080/swagger-ui.html, santé sur `/actuator/health`)
  - `./mvnw test` (jeu complet : JUnit, ArchUnit) ; `./mvnw test -Dgroups=smoke` (jeu simple)
- `frontend/` : Angular, composants standalone, signals.
  - `cd frontend && npm start` (http://localhost:4200)
  - `npm test` (sans les smoke), `npm run test:smoke` (smoke seuls), `npm run test:presentation` (composants), `npm run test:all` (tout), `npm run lint` (ESLint vérifie la règle de dépendance)
