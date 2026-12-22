# Contexte : frontend

Interface Angular de la todolist. Voir `../CONTEXT.md` pour la vue d'ensemble et `../GLOSSARY.md` pour le vocabulaire.

## Stack
Angular 22, composants standalone, signals, RxJS, Zod (validation des réponses), Vitest (`ng test`), ESLint (angular-eslint).

## Architecture (`src/app`)
Organisation par feature (`feature/task.f`, `shared/*.f`), chaque feature contenant ses couches `domain`, `application`, `infrastructure`, `presentation`. Règles complètes et vérifiées par ESLint : `src/app/AGENTS.md`.

`app.config.ts` assemble `provideTask()` et `provideNotification()`.

## Backend
L'URL de l'API est écrite en dur dans `feature/task.f/infrastructure/task.gateway.ts` (`http://localhost:8080/api/tasks`). Le backend autorise l'origine `http://localhost:4200` en CORS.

## Limites connues
L'interface n'a pas été vérifiée dans un navigateur avec le backend. Il n'y a pas de modification de titre dans l'UI, bien que le store la gère.

## Commandes
- Lancer : `npm start` (http://localhost:4200)
- Tester : `npm test`
- Lint : `npm run lint`
- Build : `npm run build`
