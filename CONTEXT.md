# Contexte : vue d'ensemble

Monorepo d'une todolist personnelle mono-utilisateur, sans authentification, en clean architecture. Vocabulaire dans `GLOSSARY.md`, commandes de lancement dans `README.md`.

## Projets

| Dossier | Contenu | Détails |
|---|---|---|
| `backend-java/` | API REST Spring Boot 4.2, Java 21, Maven, H2 fichier, Flyway | `backend-java/CONTEXT.md` |
| `frontend/` | Application Angular 22 (standalone, signals, Vitest) | `frontend/CONTEXT.md` |

Les deux projets ont les mêmes quatre couches (`domain`, `application`, `infrastructure`, `presentation`). La dépendance va vers l'intérieur, vérifiée par ArchUnit côté backend et par ESLint côté frontend.

## Décisions clés
- Deux dossiers indépendants, sans outil de monorepo, chacun avec son propre build.
- `Task` du domaine séparée de l'entité JPA, avec un mapper.
- Le frontend appelle directement `http://localhost:8080` (CORS vers `http://localhost:4200`), sans proxy.

## État
- Tests, lint et build verts des deux côtés.
- Le lien frontend et backend n'a pas été testé dans un navigateur.
- Rien n'est commité.
- Non traité : Docker, CI, proxy de développement.

## Fichiers utiles
- `GLOSSARY.md` : langage du domaine.
- `temp/handoff/` : notes de passage de relais (ignoré par git).
