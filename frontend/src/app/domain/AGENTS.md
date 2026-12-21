# Domain (frontend)

- Organisation sur deux niveaux : `domain/<entité>/<type>/`.
  - `model/` : l'entité et son identifiant brandé (`task.ts`, `task.id.ts`).
  - `gateway/` : le port (classe abstraite, jeton d'injection) et les DTO d'entrée (`<entité>.create-dto.ts`, `<entité>.update-dto.ts`).
- `shared/` : types communs à plusieurs entités (ex. `Brand`).
- Les identifiants sont brandés : `type XId = Brand<string, 'XId'>`. Le seul cast `string` → `XId` est la fonction `toXId` de `model/x-id.ts`. Utiliser `XId` partout où c'est un identifiant.
- Les ports renvoient des `Observable`, jamais de `Promise`.
- Un DTO par opération (create, update), même s'ils sont identiques.
- Dépendances autorisées : `rxjs` et les fichiers de `domain`. Pas d'`@angular/*`, pas de `zod`, aucune autre couche. Vérifié par ESLint (`no-restricted-imports`).
- Aucune validation ici : elle se fait dans `infrastructure` (schémas Zod et mapper), qui produit les objets du domaine.
- Les modèles (`Task`, `Audit`) sont des classes aux champs `readonly`, pas des interfaces. Les dates sont des `Date`.
- Les DTO d'entrée portent leurs dates en `Date` (`audit: AuditDto`, avec seulement `updatedAt`) ; la sérialisation en chaîne ISO est faite dans `infrastructure` par un schéma Zod.
