# Contrat d'API

`api-errors.json` : statuts HTTP d'erreur connus par route de l'API des tâches. Source unique lue par les tests du frontend (`task.gateway.spec.ts`) et du backend (`TaskApiTest`) : ajouter une erreur ici fait échouer le côté qui ne la teste pas encore.

Le 500 est inventorié mais non testé côté backend (erreur inattendue du serveur).
