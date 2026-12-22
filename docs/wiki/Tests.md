# Tests

## Organisation d'un test
Les specs gateway et API sont organisés **route par route**, puis par catégorie :

```
TaskGateway
└── [Read] get list of task
    ├── [Call]          la requête envoyée
    ├── [Response]      la réponse (format HAL, dates…)
    ├── [Notification]  notifications émises ou non
    └── [Error]         erreurs HTTP, réseau coupé, réponse invalide
```

## Jeux de tests
| Jeu | Frontend | Backend |
|---|---|---|
| smoke (parcours nominal) | `npm run test:smoke` | `./mvnw test -Dgroups=smoke` |
| par défaut | `npm test` (sans les smoke) | |
| complet | `npm run test:all` | `./mvnw test` |
| composants | `npm run test:presentation` | |
| gateway | `npm run test:gateway` | |
| schémas | `npm run test:schema` | |

Le frontend utilise des configurations nommées dans `angular.json` ; l'IDE a une run config `Front <jeu>` par jeu (dossier `.run/`).

## Règles
- Chaque feature a un smoke test ; chaque composant a un spec de présentation (vérifié par `npm run lint`).
- Les erreurs HTTP connues sont inventoriées dans `contract/api-errors.json`. Ajouter une erreur fait échouer le côté qui ne la teste pas encore.
- Un cas est testé dans la couche où il naît, sans doublon.

## Intégration continue
`.github/workflows/ci.yml` : un job frontend (smoke, lint, tout, build) et un job backend (smoke, puis tout).
