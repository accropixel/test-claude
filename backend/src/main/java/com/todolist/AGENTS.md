# Backend : organisation par feature

- `feature/<nom>/` : une fonctionnalité métier (ex. `task`) avec ses couches `domain`, `application`, `infrastructure`, `presentation`. `shared/<nom>/` : ce qui sert à 2 features ou plus, ou transverse (ex. `web` pour le CORS). Pas de suffixe `.f` (invalide en package Java).
- Dépendance vers l'intérieur : `domain` ne dépend de rien (ni Spring, ni Jakarta), `application` sans framework, `presentation` n'importe pas `infrastructure`.
- `feature` → `shared`, jamais l'inverse ; entre features, seul le `domain` de l'autre est importable. Tout est vérifié par `ArchitectureTest` (ArchUnit).
- Migrations Flyway globales dans `src/main/resources/db/migration` ; toute évolution de schéma = nouvelle migration.
- Réponses HAL : liste dans `_embedded.tasks`, `_links.self` par tâche, `audit: {createdAt, updatedAt}`, notifications dans `_embedded.notifications`.
- Tests : `./mvnw test`, à côté de la structure de `src/main`.

## Jeux de tests
- Chaque feature a au moins un test `@Tag("smoke")` ; `-Dgroups=smoke` les lance pour toutes les features (le tag s'applique par classe ou par méthode).
- Jeu simple : `@Tag("smoke")` (`TaskSmokeTest`, parcours nominal contrôleur → cas d'usage → H2). `./mvnw test -Dgroups=smoke`.
- Jeu complet : `./mvnw test` (inclut le simple) : domain, cas d'usage (`InMemoryTaskRepository`), persistence (`@DataJpaTest`), API (`TaskApiTest`).
- `TaskApiTest` est organisé par route (`@Nested` + `@DisplayName`, ex. `[Read] get list of task`), puis par catégorie `[Call]`, `[Response]`, `[Notification]`, `[Error]`. Il échoue si une exception gérée par `ApiExceptionHandler` n'a pas de cas d'erreur. Il échoue aussi si une erreur de `contract/api-errors.json` (partagé avec le frontend) n’a pas de cas (sauf 500).
