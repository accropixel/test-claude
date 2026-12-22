# Frontend

Angular, composants standalone, signals, Observables, Zod pour valider les réponses.

## Structure
```
src/app
├── feature/task.f
│   ├── domain/            modèle, ports (gateway), DTO
│   ├── application/       TaskStore (signals)
│   ├── infrastructure/    gateway HTTP, schémas Zod, mappers
│   ├── presentation/      TaskListComponent
│   ├── testing/           mocks, fakes, sélecteurs, inventaire d'erreurs
│   └── task.providers.ts
└── shared/{audit,notification,generic}.f
```

## Règles de code
- Observables uniquement (pas de `Promise` ni `async/await`).
- Modèles en classes aux champs `readonly`, dates en `Date`, ids brandés (`TaskId`).
- `zod` uniquement dans `infrastructure` ; `domain` n'accepte que `rxjs`.
- Seuls `*.providers.ts` et `app.config.ts` importent `infrastructure`.
- Les notifications du serveur vont à `NotificationAbstractService`.

## Sélecteurs de test
Les templates portent des `data-testid` (`<sujet>-<rôle>` en kebab-case : `task-row`, `task-title-input`…). Les specs les utilisent via `testing/task.selectors.ts`, jamais par balise ni classe CSS.

Détails complets : `frontend/src/app/AGENTS.md`.
