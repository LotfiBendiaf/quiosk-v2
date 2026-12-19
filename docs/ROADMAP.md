# Feuille de route

1. **Phase 1 — fondation (terminée)** : architecture, identité, shell et audit.
2. **Phase 2 — vitrine publique (en cours)** : accueil éditorial, catalogue et recherche de démonstration, fiches, filtres URL et présentation indicative du Pass. Restent à consolider les interactions de lecture et les assets définitifs.
3. **Phase 3 — données et comptes** : valider les règles métier, brancher le catalogue réel, l’authentification et les droits ; définir extraits et lecture sécurisée avant tout commerce.
4. **Phase 4 — transaction et auteurs** : paiement et abonnements après validation contractuelle, dépôt/modération, rémunération et pilotage autorisé.

Validation de la phase 2 : lint et build initiaux réussis ; typecheck initial perturbé par une génération concurrente de fichiers Next. La phase 2 reste partielle pour les interactions de lecture et assets définitifs. Phase 3 : migrations et seed de développement signalés comme exécutés ; tests d'authentification en cours. Resend reste à configurer pour la livraison réelle des courriels.

## Phase 3.1 — état au 16 décembre 2026

Base de développement connectée, migrations et seed de démonstration appliqués. Restent à valider avec secrets de développement : inscription, connexion, déconnexion, session, courriels Resend, favoris et autorisations en conditions réelles. Avant la vente de numéros individuels, ajouter un prix spécifique au numéro et ses règles commerciales.

## Phase 3.3 UI architecture

Radix-based component configuration, semantic tokens, form primitives, navigation forms and loading boundaries established. Remaining before administration: complete interaction and browser regression review, then install table, pagination, breadcrumb and sidebar only when used.

## Phase 4.1 — suivi

En cours : tableau de bord, politique de transitions et journal d'audit ajoutés au code. La migration et les tests d'intégration restent suspendus à la vérification de la branche Neon de développement. CRUD, éditions, médias, auteurs et utilisateurs ne sont pas terminés ; phase 4 non achevée.

### Phase 4.2 — publications

Migration d’audit appliquée sur la branche Neon de développement vérifiée. Routes de création, modification et aperçu privé, formulaire partagé et mutations transactionnelles implémentés. Tests d’intégration administrateur et navigateur encore requis avant de déclarer la phase 4.2 complète. Phase 4 globale reste en cours.

- Phase 4.3 : gestion des catégories et maisons d’édition ; validation d'intégration authentifiée sur Neon à compléter avant clôture.

- Phase 4.4 : modèle et migration des éditions, administration et visibilité publique des numéros ; validation navigateur authentifiée et transactions commerciales à suivre, sans commencer 4.5.

### Phase 4.4 — revue finale

Le Kiosque filtre ses titres de presse sur les catégories en base et sélectionne un numéro récent par titre, avec pagination ; les numéros datés dans le futur ne sont pas encore visibles. La contrainte de prix des numéros payants a été renforcée dans une migration corrective non destructive. Les droits d'achat, d'abonnement et de lecture numérique restent hors périmètre.

Phase 4.4 — acceptation finale : politique de visibilité commune, tri du Comptoir par prix de la dernière édition éligible et couverture navigateur des refus/contraintes. Aucun travail de phase 4.5 n'est engagé.

## Phase 4.5

Gestion des comptes, candidatures et approbations auteurs implémentée sur branche dédiée. La soumission de publications par les auteurs, les revenus, les versements, les abonnements et le lecteur numérique restent hors périmètre. Le retrait d'approbation d'un auteur avec publications existantes nécessite une politique éditoriale ultérieure distincte.
