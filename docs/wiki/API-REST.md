# API REST

Base : `http://localhost:8080/api/tasks`. Documentation interactive : `/swagger-ui.html` (OpenAPI : `/v3/api-docs`).

## Routes
| Méthode | Route | Effet | Succès |
|---|---|---|---|
| `GET` | `/api/tasks` | Liste des tâches (triées par création) | 200 |
| `POST` | `/api/tasks` | Crée une tâche | 201 |
| `PUT` | `/api/tasks/{id}` | Renomme une tâche | 200 |
| `PATCH` | `/api/tasks/{id}/toggle` | Inverse le statut | 200 |
| `DELETE` | `/api/tasks/{id}` | Supprime | 204 |

## Formats
Les réponses sont au format **HAL**. La liste est dans `_embedded.tasks`.

```json
{
  "id": "66aca8e9-4f35-49cc-be34-8210a6a66953",
  "title": "écrire",
  "done": false,
  "audit": { "createdAt": "2026-01-01T00:00:00Z", "updatedAt": "2026-01-01T00:00:00Z" }
}
```
- Création : `{ "title": "écrire" }` (titre non vide, 200 caractères maximum).
- Renommage : `{ "title": "...", "audit": { "updatedAt": "..." } }`. L'`updatedAt` envoyé est celui que le client a lu.

## Notifications
Si `updatedAt` est périmé, la modification est **quand même enregistrée** et la réponse contient `_embedded.notifications` avec le code `STALE_UPDATE`.

## Erreurs
Toutes les erreurs sont des `ProblemDetail` (RFC 9457, `application/problem+json`) avec `status`, `title` et `detail`.

| Route | Statuts d'erreur |
|---|---|
| liste | 500 |
| création | 400, 500 |
| renommage | 400, 404, 409, 500 |
| cocher | 400, 404, 409, 500 |
| suppression | 400, 404, 500 |

- **400** : titre invalide, JSON mal formé, id qui n'est pas un UUID, audit manquant.
- **404** : tâche inconnue.
- **409** : deux écritures simultanées sur la même tâche (verrou optimiste).

Cet inventaire est la source unique `contract/api-errors.json`, lue par les tests du frontend et du backend.
