# Contexte : frontend

Interface Angular de la todolist. Voir `../CONTEXT.md` pour la vue d'ensemble et `../GLOSSARY.md` pour le vocabulaire.

## Stack
Angular 22, composants standalone, signals, RxJS, Zod (validation des réponses), Vitest (`ng test`), ESLint (angular-eslint).

## Architecture (`src/app`)
La dépendance va toujours vers l'intérieur : `presentation` et `infrastructure` → `application` → `domain`.

| Dossier | Rôle |
|---|---|
| `domain` | `domain/<entité>/model` (`Task`, `TaskId` brandé) et `domain/<entité>/gateway` (port `TaskAbstractGateway`, DTO create/update). Seule dépendance externe : `rxjs`. Voir `src/app/domain/AGENTS.md`. |
| `application` | `TaskStore` : état en signals (`tasks`, `error`, `remaining`) et actions (charger, ajouter, renommer, cocher, supprimer). |
| `infrastructure` | `infrastructure/task` : `TaskGateway` (HTTP), schémas Zod et mapper qui valident les réponses du backend. |
| `presentation` | `TaskListComponent`. N'importe pas `infrastructure`. |

`app.config.ts` relie `TaskAbstractGateway` à `TaskGateway`. La règle de dépendance est vérifiée par `no-restricted-imports` dans `eslint.config.js`.

## Règles
- Pas de `Promise` ni de `async/await` pour les appels asynchrones : `TaskAbstractGateway` et `TaskGateway` exposent des `Observable`. Le store s'abonne et publie l'état en signals. Détail dans `src/app/infrastructure/AGENTS.md`.
- Les tests des gateways factices utilisent `of` / `throwError`.

## Backend
L'URL de l'API est écrite en dur dans `infrastructure/task/task.gateway.ts` (`http://localhost:8080/api/tasks`). Le backend autorise l'origine `http://localhost:4200` en CORS.

## Limites connues
L'interface n'a pas été vérifiée dans un navigateur avec le backend. Il n'y a pas de modification de titre dans l'UI, bien que le store la gère.

## Commandes
- Lancer : `npm start` (http://localhost:4200)
- Tester : `npm test`
- Lint : `npm run lint`
- Build : `npm run build`
