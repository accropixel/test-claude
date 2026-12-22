# Spec : réordonner les tâches par glisser-déposer

Statut : à implémenter. Tickets : #1, #2, #3, #4, #5.

## Vocabulaire (provisoire, pas encore dans `GLOSSARY.md`)

- **Position** : rang d'une **Tâche** dans la **Liste de tâches**, entier de 0 à n-1 sans trou. Les tâches à faire et faites partagent le même ordre.
- **Réordonner** : changer la **Position** d'une **Tâche** via la route dédiée.
- **Correction de positions** : liste `Pick<Task, 'id' | 'position' | 'audit'>` renvoyée par le serveur pour que le front mette à jour les tâches dont la position a changé.
- `audit.positionModifiedAt` : date de dernière modification de la **Position**, ajoutée à l'**Audit**.

## Règles de domaine

1. Une nouvelle **Tâche** prend la dernière **Position** ; `positionModifiedAt` = date de création.
2. Seuls le **Réordonnancement** et la suppression modifient des **Positions**. Create, update, patch partiel et toggle ne changent jamais la position de la tâche visée.
3. Les positions restent contiguës (0..n-1) après chaque opération, renumérotées par le serveur dans une seule transaction.
4. Pour la tâche déplacée et les tâches décalées, seul `positionModifiedAt` change. Date de modification et version restent identiques : aucun **Conflit** ni **Notification** de données périmées sur le contenu.
5. En cas de concurrence, la position du serveur l'emporte et le front se corrige avec la **Correction de positions**.
6. Migration : les tâches existantes sont positionnées selon leur date de création, `positionModifiedAt` = date de création.

## API

### Déplacement : `PATCH /api/tasks/{id}/order`

Requête : `{ "position": n, "positionModifiedAt": "<date connue du client pour cette tâche>" }`.

- `position` est un index absolu dans la liste du serveur à cet instant ; hors bornes, il est ramené à 0 ou n-1 (jamais de 400).
- Le déplacement est toujours appliqué, même si `positionModifiedAt` est périmé.
- Déjà à la bonne position : aucun changement.
- Tâche inconnue : 404 existant.
- Réponse : **Correction de positions** = tâche déplacée + tâches décalées + tâches dont `positionModifiedAt` est plus récent que celui envoyé, sans doublon par `id`.

### Écritures CRUD (create, update, patch partiel, toggle)

Le client envoie la tâche avec son `positionModifiedAt`. S'il diffère de celui du serveur, la réponse contient en plus de son résultat habituel un champ de **Correction de positions** : les tâches dont `positionModifiedAt` est plus récent. Le champ est absent quand il n'y a pas d'écart.

### Suppression : `DELETE /api/tasks/{id}`

Les tâches suivantes remontent d'un rang. Réponse 200 avec la **Correction de positions** correspondante (au lieu d'un 204).

## Front

- Le modèle `Task`, les schémas, le mapper et la gateway exposent `position` et `audit.positionModifiedAt`.
- Le store applique le déplacement de façon optimiste, puis fusionne la correction par `id` (remplace `position` et `audit`) et retrie par `position`.
- Un seul déplacement en vol ; les suivants sont mis en file et partent avec le `positionModifiedAt` à jour.
- Échec (réseau, 4xx) : retour à la liste d'avant le déplacement et affichage de l'erreur existante.
- Présentation : `@angular/cdk/drag-drop` avec poignée de déplacement visible, une seule liste.

## Hors périmètre

- Déplacement au clavier (boutons monter/descendre), à traiter séparément.
- Indices fractionnaires / lexorank : rejetés au profit d'entiers contigus renumérotés côté serveur.

## Tickets

| # | Ticket | Dépend de |
|---|--------|-----------|
| 1 | [Order] task - position et audit en base | |
| 2 | [Order] task - route PATCH de déplacement | #1 |
| 3 | [Order] task - suppression et écritures CRUD avec correction | #1 |
| 4 | [Order] task - front : modèle, gateway et store | #2, #3 |
| 5 | [Order] task - drag & drop dans la liste | #4 |
