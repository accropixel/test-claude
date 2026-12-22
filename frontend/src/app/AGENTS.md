# Frontend : organisation par feature

## Organisation
- `feature/<nom>.f/` : une fonctionnalité métier (ex. `task.f`). `shared/<nom>.f/` : fonctionnalité transverse ou utilisée par 2 features ou plus (`audit.f`, `notification.f` avec les erreurs, `generic.f` avec `Brand`).
- Une feature contient ses couches : `domain/`, `application/`, `infrastructure/`, `presentation/`, plus `testing/` (mocks et fakes, hors build) et `<nom>.providers.ts`.
- Un sous-dossier `<entité>/` dans une couche n'existe que si la feature a plusieurs entités.
- Les specs sont à côté du fichier testé. Nom de fichier : l'entité d'abord (`task.create-dto.ts`).
- Pas trop granulaire : un concept générique (ex. `Brand`) va dans `generic.f`.

## Dépendances (vérifiées par ESLint)
- `feature` → `shared`, jamais l'inverse.
- Entre features, seul le `domain` de l'autre est importable.
- Seuls `*.providers.ts` et `app.config.ts` importent `infrastructure` ; `app.config.ts` ne fait qu'assembler les `provide<Feature>()`.
- `presentation` et `application` n'importent pas `infrastructure`.
- `domain` : seules dépendances `rxjs` et ses propres fichiers. `zod` uniquement dans `infrastructure`.

## Règles de code
- Observables uniquement : pas de `Promise`, `async/await`, `firstValueFrom`. Les ports et gateways renvoient l'Observable de `HttpClient`; l'abonnement se fait dans `application`.
- Modèles : classes aux champs `readonly`, dates en `Date`. Ids brandés `XId`, seul cast : `toXId`.
- Un DTO par opération (`<entité>.create-dto.ts`, `<entité>.update-dto.ts`) dans `domain/gateway/` ; la sérialisation ISO se fait en `infrastructure` via un schéma Zod.
- Schémas Zod (`<nom>.schema.ts`) : transforment en objets du domaine ; les mappers renvoient des objets `readonly`.
- Erreurs d'infrastructure : classes `<nom>.error.ts` dans `shared/notification.f/infrastructure`.
- Réponses HAL : liste dans `_embedded.tasks`, notifications dans `_embedded.notifications`, `_links` ignoré. Les notifications vont à `NotificationAbstractService`.
- Tests : `[Sujet] Description` (`[Create]`, `[Read]`, `[Update]`, `[Delete]`, `[Error]`).

## Jeux de tests
- Chaque feature (`feature/*` et `shared/*`) a son `<feature>.smoke.spec.ts` ; les commandes ci-dessous lancent tous les specs de toutes les features d'un coup (filtre par nom de fichier).
- Jeu simple (`*.smoke.spec.ts`) : un parcours nominal composant → store → gateway → HTTP simulé. `npm run test:smoke`.
- Jeu `presentation` (`*.presentation.spec.ts`, `npm run test:presentation`) : composants isolés, store réel et gateway factice, sans HTTP. Chaque composant de `presentation/` doit en avoir un.
- Jeu par défaut (`npm test`) : tous les specs sauf les smoke. Jeu `all` (`npm run test:all`) : tous les specs, dont les smoke. Jeux nommés = configurations `angular.json` (`smoke`, `presentation`, `gateway`, `schema`, `all`), avec une run config IDE `Front <jeu>` dans `.run/`. Le spec de la gateway est organisé par route (`describe('[Read] get list of task')`), puis par catégorie `[Call]`, `[Response]`, `[Notification]`, `[Error]` (toujours présentes). Réponses valides (HAL, `Date`, `readonly`) dans `[Response]` ; erreurs HTTP (`error 500 when ...`), réseau coupé et réponses rejetées par Zod dans `[Error]`.
- Les erreurs HTTP connues par route sont inventoriées dans `contract/api-errors.json` ; (voir `contract/README.md`) ; le frontend ne lit pas le corps des erreurs (ProblemDetail) et traite tout statut d'erreur, dont le 409, comme une erreur HTTP générique ; toute nouvelle erreur s'y ajoute, puis dans ce spec et dans `TaskApiTest` (backend) : l'un des deux échoue tant qu'il manque.
- Sélecteurs : les specs ciblent le DOM par `data-testid` (`<sujet>-<rôle>` en kebab-case : `task-row`, `task-title-input`, `task-delete-button`…), jamais par balise ni classe CSS. Toujours présents dans les templates, sans paramètre de lancement. Chaque feature expose ses sélecteurs dans `testing/<feature>.selectors.ts`.
- Garde-fous (`npm run lint`, via `scripts/check-specs.mjs`) : chaque feature (sauf `generic.f`) a son smoke spec et chaque composant de `presentation/` son `*.presentation.spec.ts`.
- Pas de doublon : un cas est testé dans la couche où il naît.
