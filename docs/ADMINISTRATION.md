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

`Textarea`, `Card`, `Checkbox`, `Popover` et `Command` proviennent du registre shadcn. La sélection des auteurs et catégories utilise une composition recherchable avec badges.

Les tests unitaires de politique éditoriale passent. Les routes d’administration, de création et d’aperçu privé ont été testées sans session : le flux Next.js redirige vers `/connexion`. Après implémentation, les volumes de développement restent 12 publications et 6 utilisateurs ; aucune entrée d’audit n’a été créée par les contrôles de lecture. Les scénarios d’intégration authentifiés de création/modification/publication et l’essai navigateur administrateur ne sont pas encore validés ; la phase 4.2 ne doit pas être considérée terminée sur cette seule base. Aucun achat réel n’est activé.

## Phase 4.3 : référentiels

Les routes `/administration/categories` et `/administration/editeurs` permettent recherche et pagination côté serveur, création, modification et suppression contrôlée. Chaque mutation vérifie le rôle administrateur, valide les données avec Zod, et écrit l'audit dans une transaction sérialisable. Les clés étrangères restrictives empêchent la suppression de référentiels utilisés, y compris en cas de concurrence. Les slugs sont uniques. Le prix du formulaire est exprimé en DZD et converti côté serveur en centimes entiers. Les couvertures internes et les hôtes HTTPS approuvés sont acceptés.

La connexion locale non versionnée a été vérifiée par comparaison de son hôte avec le compute de la branche `development` (`br-patient-sea-bdacxdje`) du projet `quiosk` (`floral-smoke-56078121`) et de sa base `neondb`. Aucun identifiant n’est consigné ici. Le formulaire soumet `priceDzd` (montant en DZD) ; la base conserve `priceMinor`. Le maximum accepté par la validation actuelle est **9 999 999,99 DZD** (999 999 999 unités mineures). Aucun reset ni seed n’a été exécuté.

### Revue corrective (17 décembre 2026)

`pnpm lint`, `pnpm typecheck`, `pnpm format`, deux passages de `pnpm test` (4 tests chacun) et `pnpm build` ont réussi avec Node 24. Le premier passage de `pnpm test` a signalé l'absence de script ; le script a été ajouté avant de reprendre la séquence. Les tests authentifiés de création, modification, conflit de slug, suppression référencée, audit et intégration du formulaire de publication **n'ont pas été exécutés** : le dépôt ne fournit pas encore ce scénario et la boîte d'authentification de développement est désactivée. La branche nécessite donc encore cette validation avant approbation finale.

### Acceptation Phase 4.3

Le test navigateur `AUTH_DEV_MAILBOX=1 ADMIN_TEST_DEVELOPMENT=1 pnpm test:admin` impose l'origine locale `http://localhost:3001`, le point de connexion Neon `development` vérifié et une boîte aux lettres de développement. Il crée des comptes dédiés et des références au préfixe unique `admin-accept-*`. Il vérifie les accès invité/lecteur/administrateur, les créations et modifications de catégorie, éditeur et publication, le slug en doublon, la conservation des champs après erreur, le prix payant→gratuit, l'aperçu privé, les refus de suppression des références utilisées, la suppression après détachement des références du test, les audits et l'ouverture clavier de la sélection multiple à largeur mobile. Les comptes et audits du test restent pour la traçabilité ; aucune donnée préexistante n'est supprimée.

Sous Node 24, la validation finale comprend `pnpm lint`, `pnpm typecheck`, `pnpm format`, deux passages de `pnpm test`, le test navigateur ci-dessus et `pnpm build`. Le premier lancement de `pnpm typecheck` avec Node 20 a échoué dans une dépendance Prisma (`ERR_REQUIRE_ESM`), puis a réussi avec Node 24. Les premières itérations du test navigateur ont révélé une largeur de sidebar non appliquée sous Tailwind 4 ; le contrôle a été corrigé et le scénario authentifié a ensuite réussi. La fusion dans `main` reste manuelle.

## Phase 4.4 — éditions

`/administration/editions` liste les numéros avec filtres et pagination serveur ; `/nouveau`, `/[id]` et `/[id]/apercu` permettent la création, la modification et l'aperçu privé. Chaque page et action vérifie le rôle administrateur. Les nouveaux numéros sont des brouillons. Les transitions suivent `DRAFT → IN_REVIEW → PUBLISHED → ARCHIVED → DRAFT` selon la politique éditoriale existante ; la première date de publication est conservée. Un titre parent publié est exigé avant la publication du numéro. Les modifications et transitions utilisent une vérification de version et créent un audit dans la même transaction. L'archivage remplace la suppression permanente.

Validation du 18 décembre 2026 sous Node 24 : `pnpm lint` réussi avec cinq avertissements d'images non optimisées, `pnpm typecheck`, `pnpm format`, trois passages de `pnpm test` (6/6 chacun) et `pnpm build` réussis. `pnpm test:admin` (scénario 4.3) a réussi, puis le scénario navigateur des éditions a réussi après correction d'une assertion de page introuvable avec rendu diffusé. Les fixtures créées par le test d'éditions sont supprimées, les références d'audit sont préservées et le rôle temporaire `ADMIN` est révoqué.

La revue corrective ultérieure remplace cette liste historique : les doublons, la presse payante, la restauration, les accès lecteurs, les dates futures et le tri sont couverts par le scénario d’acceptation. Les sélecteurs natifs restent retenus pour les formulaires HTML ; aucun achat ni droit d’accès commercial n’est activé.

### Revue Phase 4.4

La politique `isEditionPublicationReady` s'applique à la publication et à chaque modification d'un numéro déjà publié : libellé, description, couverture effective, parent publié et classification/prix doivent rester valides. La réaffectation d'un numéro publié est refusée. Un changement de type parental incompatible avec les numéros existants est également refusé.

### Acceptation finale des éditions

Les sélecteurs natifs des formulaires d'édition restent intentionnellement utilisés : ils participent directement aux formulaires HTML/Server Actions, conservent la navigation clavier et évitent un état client supplémentaire. Les champs de sélection recherchable des référentiels utilisent déjà les primitives shadcn. Le prix d'un magazine public provient exclusivement de son dernier numéro publié et éligible ; le prix historique du titre parent ne sert pas au tri.

Validation finale du 19 décembre 2026 sous Node 24.24.0 : `pnpm lint` réussi sans avertissement ; `pnpm typecheck`, `pnpm format`, trois passages de `pnpm test` (6/6 chacun) et `pnpm build` réussis. Le scénario Playwright des éditions a réussi séparément sur Neon development, sans reset ni seed.

## Phase 4.5 — comptes et auteurs

`/administration/utilisateurs` et `/administration/auteurs` proposent des recherches et filtres serveur avec pagination de 20 éléments. Les détails montrent les états, relations et audits pertinents. Chaque page et chaque action revérifie le rôle administrateur. Les actions exigent une confirmation ; suspension, restauration et refus exigent un motif. Les mots de passe, jetons et identifiants OAuth ne sont jamais sélectionnés.

| Entité      | Transition autorisée | Effet                                                                                                                                                                                              |
| ----------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compte      | ACTIVE → SUSPENDED   | Révocation des sessions, rôle réduit à READER. Le dernier administrateur actif et l'acteur lui-même sont protégés. Un auteur avec publication publiée nécessite une décision éditoriale distincte. |
| Compte      | SUSPENDED → ACTIVE   | Réactivation comme READER ; aucun privilège n'est restauré automatiquement.                                                                                                                        |
| Candidature | absence → PENDING    | Lecteur actif et vérifié uniquement.                                                                                                                                                               |
| Candidature | PENDING → APPROVED   | Rôle AUTHOR attribué dans la même transaction ; sessions révoquées.                                                                                                                                |
| Candidature | PENDING → REJECTED   | Le rôle READER est conservé, avec motif.                                                                                                                                                           |
| Candidature | REJECTED → PENDING   | Nouvelle soumission par le même lecteur vérifié, sans création d'un second profil.                                                                                                                 |

Aucune promotion ADMIN n'est ouverte par l'interface. Elle reste réservée au bootstrap explicite. Un retrait d'approbation d'un auteur ayant des publications requiert une procédure éditoriale distincte : les liens d'attribution ne sont jamais supprimés automatiquement. La transaction `Serializable` et un verrou consultatif PostgreSQL commun sérialisent les changements sensibles. Chaque changement écrit son audit dans la même transaction.

Les filtres de liste utilisent des `<select>` natifs pour conserver une soumission GET sans état client ni dépendance JavaScript ; les confirmations utilisent la primitive shadcn `AlertDialog`. Cette exception est limitée aux filtres URL.

### Vérification finale 4.5 (19 décembre 2026, Node 24.24.0)

Séquence demandée : `pnpm lint` réussi sans erreur ni avertissement ; `pnpm typecheck` réussi ; `pnpm format` réussi ; `pnpm test` trois passages, 6/6 à chaque passage ; `pnpm build` réussi. `AUTH_DEV_MAILBOX=1 ADMIN_TEST_DEVELOPMENT=1 pnpm test:admin` : 3/3 scénarios Playwright réussis sur Neon `development`, dont le scénario 4.5 et les régressions 4.3/4.4. `prisma migrate deploy` a appliqué uniquement `20261219120000_author_user_management`, puis `prisma migrate status` a confirmé le schéma à jour. Les profils auteurs et les liens de publication préexistants étaient au nombre de zéro avant migration ; leur conservation a donc été vérifiée par les comptes, mais non par un exemple de publication liée. Le cas d'unique dernier administrateur et la concurrence entre deux suspensions n'ont pas été exécutés sur cette base partagée contenant plusieurs administrateurs ; ils restent à valider en environnement isolé.
