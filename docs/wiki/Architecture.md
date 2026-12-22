# Architecture

Clean architecture **organisée par feature** : chaque feature contient ses propres couches, plutôt que de répartir toutes les features dans des dossiers techniques communs. Décision : `docs/adr/0001-organisation-par-feature.md`.

## Les couches d'une feature
| Couche | Rôle |
|---|---|
| `domain` | Modèle métier et ports, sans dépendance externe |
| `application` | Cas d'usage |
| `infrastructure` | Persistance, HTTP, configuration, frameworks |
| `presentation` | Contrôleur REST (backend) ou composants (frontend) |

La dépendance va vers l'intérieur : `presentation` et `infrastructure` dépendent de `application` et `domain`, jamais l'inverse.

## Règles entre features
- `feature` peut utiliser `shared`, jamais l'inverse.
- Une feature n'importe une autre feature que par son `domain`.

## Disposition
- Frontend : `src/app/feature/task.f/`, `src/app/shared/{audit,notification,generic}.f/`
- Backend : `com.todolist.feature.task.*`, `com.todolist.shared.*`

## Vérification automatique
- Backend : ArchUnit (`ArchitectureTest`).
- Frontend : règles ESLint générées par feature (`npm run lint`).
- Frontend : `scripts/check-specs.mjs` (dans `npm run lint`) exige un smoke spec par feature et un spec de présentation par composant.

## Décisions clés
- Deux projets indépendants, sans outil de monorepo.
- `Task` du domaine est séparée de l'entité JPA, avec un mapper.
- Pas de proxy de développement ; le frontend appelle directement le backend.
