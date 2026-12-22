# Démarrage rapide

## Prérequis
Java 21, Node 24 et npm. Maven est fourni par le wrapper `./mvnw`.

## Backend
```bash
cd backend
./mvnw spring-boot:run
```
- API : http://localhost:8080/api/tasks
- Swagger UI : http://localhost:8080/swagger-ui.html
- Santé : http://localhost:8080/actuator/health
- Console H2 (profil `dev` seulement) : http://localhost:8080/h2-console

> Lancez toujours depuis `backend/` : l'URL de base par défaut `./data/todolist` est relative au dossier de lancement. Dans IntelliJ, le « Working directory » doit être `backend/`.

## Frontend
```bash
cd frontend
npm ci
npm start
```
Application sur http://localhost:4200. Elle appelle directement `http://localhost:8080` (CORS autorisé pour cette origine).

## Vérifier que tout est vert
```bash
cd backend && ./mvnw test
cd frontend && npm run lint && npm run test:all && npx ng build
```
