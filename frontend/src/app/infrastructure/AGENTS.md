# Infrastructure (frontend)

- Les adaptateurs HTTP implémentent les ports du domaine et renvoient des `Observable`. Pas de `Promise`, `async/await`, `firstValueFrom` ni `lastValueFrom`.
- Retourner directement l'Observable de `HttpClient`, sans le convertir.
- Ne pas s'abonner ici : l'abonnement se fait dans la couche `application`.
- Cette couche n'est importée que par `app.config.ts`.
