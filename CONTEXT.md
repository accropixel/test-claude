# Contexte : vue d'ensemble

Monorepo d'une todolist personnelle mono-utilisateur, sans authentification, en clean architecture. Vocabulaire dans `GLOSSARY.md`, commandes de lancement dans `README.md`.

## Projets

| Dossier | Contenu | Détails |
|---|---|---|
| `backend/` | API REST Spring Boot 4.2, Java 21, Maven, H2 fichier, Flyway | `backend/CONTEXT.md` |
| `frontend/` | Application Angular 22 (standalone, signals, Vitest) | `frontend/CONTEXT.md` |

Les deux projets sont organisés par feature (`feature/task`, `shared/*`), chaque feature contenant ses quatre couches (`domain`, `application`, `infrastructure`, `presentation`). Voir `docs/adr/0001-organisation-par-feature.md`. La dépendance va vers l'intérieur, vérifiée par ArchUnit (`backend`) et ESLint (`frontend`).

## Décisions clés
- Deux projets indépendants, sans outil de monorepo, chacun avec son propre build.
- `Task` du domaine séparée de l'entité de persistence JPA, avec un mapper.
- Le frontend appelle directement `http://localhost:8080` (CORS vers `http://localhost:4200`), sans proxy.

## État
- Tests, lint et build verts pour chaque projet.
- Le lien frontend et backend n'a pas été testé dans un navigateur.
- Rien n'est commité.
- Non traité : Docker, CI, proxy de développement.

## Fichiers utiles
- `GLOSSARY.md` : langage du domaine.
- `temp/handoff/` : notes de passage de relais (ignoré par git).
