# Todolist

Application de gestion de tâches personnelles : une personne tient une liste de choses à faire et les coche une fois accomplies.

## Language

**Tâche** (`Task`):
Une chose à faire, définie par un titre, un statut et un **Audit**.
_Avoid_: Todo, item, élément

**Liste de tâches**:
L'ensemble des **Tâches** de l'application. Il n'en existe qu'une.
_Avoid_: Todolist (nom du produit uniquement), projet

**Titre**:
Le texte non vide, de 200 caractères maximum, qui décrit une **Tâche**.
_Avoid_: Nom, libellé, description

**Statut** (`done`):
Indique si une **Tâche** est à faire ou faite.
_Avoid_: État, complétion

**Audit**:
Les dates de création et de dernière modification d'une **Tâche**.
_Avoid_: Historique, horodatage

**Notification**:
Message d'information renvoyé par le serveur après une action, par exemple lorsqu'une modification repose sur des données périmées de la **Tâche** (son **Audit** a changé depuis).
_Avoid_: Alerte, avertissement

**Conflit**:
Refus d'une écriture parce que la **Tâche** a été modifiée au même instant par une autre requête. Distinct de la **Notification** de données périmées, qui n'empêche pas l'écriture.
_Avoid_: Collision, erreur de version

**Cocher** (`toggle`):
Inverser le **Statut** d'une **Tâche**, dans les deux sens.
_Avoid_: Compléter, valider
