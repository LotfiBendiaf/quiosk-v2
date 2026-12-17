# Administration éditoriale — état de la phase 4.1

L'espace `/administration` est réservé aux administrateurs. La liste des publications et le tableau de bord utilisent les données Prisma.

## Politique de statut

| Statut courant | Destination autorisée |
| -------------- | --------------------- |
| DRAFT          | IN_REVIEW             |
| IN_REVIEW      | DRAFT, PUBLISHED      |
| PUBLISHED      | ARCHIVED              |
| ARCHIVED       | DRAFT                 |

Une publication ne peut être publiée sans titre, description, couverture, slug, langue, catégorie, attribution ou auteur approuvé et informations commerciales cohérentes. Le prix des titres payants est un entier positif en unité mineure et la devise actuelle est DZD. La date de première publication est conservée. Les transitions sont effectuées par mise à jour conditionnelle dans une transaction avec audit.

## Déploiement et limites

La migration `20261217120000_editorial_audit` doit être appliquée **uniquement après vérification explicite de la branche Neon de développement**. Elle n'a pas été exécutée lors de cette intervention. Le tableau de bord et les changements de statut dépendent de cette migration. Le stockage de couverture, le CRUD complet, les éditions et la gestion des comptes restent à implémenter ; aucune fonction d'achat n'est activée. Les commandes d'intégration ne doivent jamais cibler la production.

Le registre shadcn configuré ne fournit pas actuellement `native-select` ou `pagination` à son URL `new-york` ; les contrôles concernés restent natifs et nécessitent une révision avant achèvement de la phase.
