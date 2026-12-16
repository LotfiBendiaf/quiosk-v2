# Feuille de route
1. **Phase 1 — fondation (terminée)** : architecture, identité, shell et audit.
2. **Phase 2 — vitrine publique (en cours)** : accueil éditorial, catalogue et recherche de démonstration, fiches, filtres URL et présentation indicative du Pass. Restent à consolider les interactions de lecture et les assets définitifs.
3. **Phase 3 — données et comptes** : valider les règles métier, brancher le catalogue réel, l’authentification et les droits ; définir extraits et lecture sécurisée avant tout commerce.
4. **Phase 4 — transaction et auteurs** : paiement et abonnements après validation contractuelle, dépôt/modération, rémunération et pilotage autorisé.

Validation de la phase 2 : lint et build initiaux réussis ; typecheck initial perturbé par une génération concurrente de fichiers Next, à relancer seul. La phase 2 reste partielle pour les interactions de lecture et assets définitifs. La phase 3 est en cours : schéma, migration hors ligne, auth et catalogue codés ; migration, seed et essais d’intégration bloqués par les identifiants absents.

## Phase 3.1 — état au 16 décembre 2026
Base de développement connectée, migrations et seed de démonstration appliqués. Restent à valider avec secrets de développement : inscription, connexion, déconnexion, session, courriels Resend, favoris et autorisations en conditions réelles. Avant la vente de numéros individuels, ajouter un prix spécifique au numéro et ses règles commerciales.
