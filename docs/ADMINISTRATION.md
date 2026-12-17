# Administration éditoriale

L’espace `/administration` est réservé aux administrateurs. La liste, la vue d’ensemble et les pages de création, modification et aperçu privé lisent les données via Prisma.

## Phase 4.2 : publications

- `/administration/publications/nouveau` crée exclusivement un brouillon.
- `/administration/publications/[id]` modifie une publication et ses relations avec les auteurs, catégories et maison d’édition existants.
- `/administration/publications/[id]/apercu` est un aperçu privé ; l’autorisation administrateur est vérifiée sur cette route.
- Les mutations exigent une session administrateur et valident les données côté serveur avec Zod. Un slug unique, des références existantes et un prix positif pour l’accès payant sont requis. Un titre gratuit n’a aucun prix payable.
- Les modifications, relations et entrées d’audit sont atomiques. La version de modification est contrôlée et la transaction utilise l’isolation `Serializable`. Un titre publié ne peut perdre ses métadonnées, sa catégorie ou ses auteurs approuvés. Le formulaire ne change jamais le statut.
- L’URL de couverture doit être HTTPS. La prévisualisation et le remplacement de cette référence sont disponibles ; aucun upload n’est simulé. Le stockage Cloudinary est hors de ce périmètre.

## Politique de statut

| Statut courant | Destination autorisée |
| -------------- | --------------------- |
| DRAFT          | IN_REVIEW             |
| IN_REVIEW      | DRAFT, PUBLISHED      |
| PUBLISHED      | ARCHIVED              |
| ARCHIVED       | DRAFT                 |

La publication exige titre, description, couverture, slug, langue, catégorie, attribution ou auteur approuvé et informations commerciales cohérentes. La date de première publication est conservée. L’archivage exige une confirmation.

## Migration et contrôles

Le 17 décembre 2026, les deux URL ont été rapprochées de l’endpoint Neon `development` du projet `quiosk`, branche `br-patient-sea-bdacxdje`, base `neondb`, sans révéler les identifiants. La migration `20261217120000_editorial_audit` a été appliquée par `prisma migrate deploy`. La table `AuditLog` existe ; les nombres de publications (12) et d’utilisateurs (6) sont restés identiques avant/après. Aucun reset ou seed n’a été exécuté.

Le registre shadcn `new-york` configuré n’a pas fourni `native-select`, même avec la CLI courante. `Textarea`, `Card` et `Checkbox` proviennent du registre officiel ; les listes de sélection restent des éléments HTML natifs accessibles, cohérents avec les primitives Radix déjà installées.

Les tests unitaires de politique éditoriale passent. Les routes d’administration, de création et d’aperçu privé ont été testées sans session : le flux Next.js redirige vers `/connexion`. Après implémentation, les volumes de développement restent 12 publications et 6 utilisateurs ; aucune entrée d’audit n’a été créée par les contrôles de lecture. Les scénarios d’intégration authentifiés de création/modification/publication et l’essai navigateur administrateur ne sont pas encore validés ; la phase 4.2 ne doit pas être considérée terminée sur cette seule base. Aucun achat réel n’est activé.

## Phase 4.3 : référentiels

Les routes `/administration/categories` et `/administration/editeurs` permettent recherche et pagination côté serveur, création, modification et suppression contrôlée. Chaque mutation vérifie le rôle administrateur, valide les données avec Zod, et écrit l'audit dans une transaction sérialisable. Les clés étrangères restrictives empêchent la suppression de référentiels utilisés, y compris en cas de concurrence. Les slugs sont uniques. Le prix du formulaire est exprimé en DZD et converti côté serveur en centimes entiers. Les couvertures internes et les hôtes HTTPS approuvés sont acceptés.

Les tests d'intégration sur Neon restent à exécuter après confirmation de la cible : l'environnement local de ce worktree ne correspond pas à l'endpoint de développement consigné ci-dessus.
