# Contrat d'API

`api-errors.json` : statuts HTTP d'erreur connus par route de l'API des tâches. Source unique lue par les tests du frontend (`task.gateway.spec.ts`) et du backend (`TaskApiTest`) : ajouter une erreur ici fait échouer le côté qui ne la teste pas encore.

Le 500 (erreur inattendue) n’est pas testé côté backend ; le 409 (écriture simultanée) l’est par `TaskConflictApiTest`.
