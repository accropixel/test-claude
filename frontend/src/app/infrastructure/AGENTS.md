# Infrastructure (frontend)

- Les adaptateurs HTTP implémentent les ports du domaine et renvoient des `Observable`. Pas de `Promise`, `async/await`, `firstValueFrom` ni `lastValueFrom`.
- Retourner directement l'Observable de `HttpClient`, sans le convertir.
- Ne pas s'abonner ici : l'abonnement se fait dans la couche `application`.
- Cette couche n'est importée que par `app.config.ts`.
- Les erreurs propres à l'infrastructure sont des classes dans `error/` (`<nom>.error.ts`), jamais déclarées dans les mappers ou gateways.
- Chaque schéma Zod (`<nom>.schema.ts`) transforme la réponse en objets du domaine (`new Task(...)`, `new Audit(...)`) et convertit les dates ISO en `Date`. Un schéma par type (ex. `shared/audit.schema.ts`). Les mappers renvoient des objets `readonly`.
- Les réponses du backend sont au format HAL : liste dans `_embedded.tasks`, notifications dans `_embedded.notifications` ; `_links` est ignoré.
- Les notifications du backend ne remontent pas dans le résultat des gateways : elles sont envoyées à `NotificationAbstractService` (port du domaine). `NotificationService` l'implémente avec `console.info()`.
