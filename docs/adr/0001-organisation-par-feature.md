# Organisation du code par feature

Le code du frontend et du backend est rangé par feature (`feature/task.f/`, `shared/notification.f/`…), chaque feature contenant ses propres couches (`domain`, `application`, `infrastructure`, `presentation`), plutôt que par couche technique avec toutes les features mélangées. Cela suit la façon dont le métier est documenté, chiffré et planifié, et garde une feature lisible d'un seul tenant.

## Considered Options
- Couches au premier niveau (`domain/`, `application/`…) : rejeté, les features s'y mélangent et la frontière entre elles n'est pas visible.

## Consequences
- La règle de dépendance entre couches reste vérifiée (ESLint, ArchUnit) à l'intérieur de chaque feature.
- Une feature n'importe une autre feature que par son `domain` ; `shared` ne dépend jamais de `feature`.
