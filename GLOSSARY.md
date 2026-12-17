# Todolist

Application de gestion de tâches personnelles : une personne tient une liste de choses à faire et les coche une fois accomplies.

## Language

**Tâche** (`Task`):
Une chose à faire, définie par un titre, un statut et une date de création.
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

**Cocher** (`toggle`):
Inverser le **Statut** d'une **Tâche**, dans les deux sens.
_Avoid_: Compléter, valider
