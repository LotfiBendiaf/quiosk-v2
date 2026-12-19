# Base de données — phase 3

Prisma 7.10.1, adaptateur Neon 7.10.1 et PostgreSQL. Le client généré est dans `src/generated/prisma`. `DATABASE_URL` doit être l’URL Neon poolée pour les requêtes ; `DIRECT_URL` est l’URL directe, réservée aux migrations. Les deux variables sont exclusivement serveur. Le schéma est dans `prisma/schema.prisma` ; la migration initiale SQL est dans `prisma/migrations`.

1. Créer une **base de développement distincte** dans Neon.
2. Copier `.env.example` vers `.env` et renseigner les URL de développement, la clé Better Auth (32 caractères minimum), l’URL publique et les paramètres Resend.
3. `pnpm db:validate && pnpm db:generate`.
4. Vérifier explicitement la cible de `DIRECT_URL`, puis `pnpm db:migrate`.
5. Pour charger les titres fictifs uniquement en développement : `ALLOW_DEMO_SEED=true pnpm db:seed`.

Ne jamais utiliser le seed sur une base de production. Les prix sont stockés en unités mineures : les livres autonomes portent leur prix sur le titre, les éditions récurrentes portent leur propre prix. Les livres n’ont pas besoin de numéro. La classification d’accès est distincte du prix et ne constitue pas un droit de lecture.

Les futurs modèles (commandes, paiements, abonnements, droits, progression et revenus auteurs) sont volontairement exclus. Les profils d’auteurs sont liés à un compte approuvé ; les attributions fictives du seed ne créent pas de compte ni de droit d’auteur.

## Validation du 16 décembre 2026

Projet Neon `quiosk` (`floral-smoke-56078121`), branche non protégée `development` (`br-patient-sea-bdacxdje`), base `neondb` : cible des deux URL vérifiée sans révéler les identifiants. `DATABASE_URL` est poolée ; `DIRECT_URL` est directe. Connexion MCP réussie. Deux migrations appliquées, statut à jour, 13 tables publiques. Le seed de démonstration a réussi deux fois : 12 publications publiées et 11 catégories après la seconde exécution. `pnpm db` a été tenté deux fois mais aucun script `db` n’existe ; `pnpm db:seed` et `prisma migrate deploy` ont été utilisés. Le prix par numéro reste une exigence de modèle avant toute vente individuelle de numéros.

## Journal éditorial (migration appliquée)

`AuditLog` relie l'identité administrateur aux actions éditoriales avec date et métadonnées non sensibles. La migration `20261217120000_editorial_audit` n'a pas été appliquée : la cible Neon de développement doit être vérifiée explicitement avant exécution.

## Phase 4.4 — numéros et éditions

`Publication` porte l'identité et les métadonnées du titre. Un `BOOK` autonome conserve son prix dans `Publication.priceMinor`. Les titres `MAGAZINE` et `PRESS` sont récurrents : chaque `PublicationIssue` porte son statut, sa classification d'accès et son prix en unités mineures DZD. Le prix du parent ne fait pas autorité pour leurs numéros. Les droits commerciaux futurs (achat, abonnement, accès au contenu) ne sont pas modélisés ici.

La migration `20261218120000_issue_editorial_pricing` a été appliquée sur la branche Neon `development` (`br-patient-sea-bdacxdje`) après comparaison des hôtes poolé/direct avec le compute de la branche et constat de **zéro** ligne `PublicationIssue`. Elle conserve les publications. Une garde explicite bloque la migration si des numéros historiques inattendus sont présents : ils exigeraient une revue manuelle des slugs, classifications, statuts et prix ; aucun prix n'est inventé et aucun numéro n'est publié automatiquement. Les clés étrangères `Restrict`, l'unicité du numéro et du slug par parent, les contrôles de prix et l'interdiction des numéros sur les livres ou payants sur la presse sont conservés au niveau base.

La migration complémentaire `20261218130000_issue_parent_type_guard` empêche aussi qu'un parent ayant des numéros devienne un livre, ou qu'un parent avec numéro payant devienne un titre de presse. Elle a été appliquée sur la même cible de développement vérifiée.

## Correction Phase 4.4

La migration additive `20261218140000_issue_price_nonnull` a été appliquée sur la cible Neon `development` vérifiée, sans reset ni seed. Le CHECK impose désormais explicitement `priceMinor IS NOT NULL` et `currency IS NOT NULL` pour les numéros payants ; les numéros gratuits conservent les deux valeurs à `NULL`. Les éditions de presse payantes et les éditions rattachées à un livre restent interdites par les gardes parentales.

### Éligibilité publique des numéros

Un numéro n'est public que si son statut et celui de son parent sont `PUBLISHED` et si sa date d'édition n'est pas future selon le jour civil `Africa/Algiers`. La date est stockée à midi UTC comme date représentative ; la comparaison publique se fait avec midi UTC du jour local, afin qu'une édition du jour soit visible dès minuit à Alger. Les contraintes SQL imposent le couple prix/devise nul pour `FREE` et un prix strictement positif en DZD pour `PAID`.

## Migration 4.5

`20261219120000_author_user_management` ajoute `AccountStatus` (`ACTIVE` par défaut), la date et le motif de suspension, ainsi que la date, l'identité du réviseur et le motif de refus des candidatures. Aucune table ou relation n'est supprimée. La cible a été vérifiée : projet `quiosk` (`floral-smoke-56078121`), branche `development` (`br-patient-sea-bdacxdje`), base `neondb` ; les URL poolée et directe pointent vers le même compute. Avant migration : 54 utilisateurs, 0 profils auteurs, 0 liens publication-auteur. Après `prisma migrate deploy` : 54 utilisateurs, 54 actifs, 0 profils et 0 liens. Aucune réinitialisation ni seed.
