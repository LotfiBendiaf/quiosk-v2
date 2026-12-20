# Recette client Quiosk V1

## État vérifié — 20 décembre 2026

Nouvelle vérification directe via l’intégration Neon sur `quiosk-uat-v1` (`br-billowing-shape-bdweawp9`) : `pnpm db:deploy` (9 migrations, aucune en attente), `pnpm uat` et `pnpm test:uat` réussis avec `.env.uat` privé. Comptages SQL après exécution : 36 publications (17 UAT), 14 éditions (12 UAT), 54 médias, 85 utilisateurs (4 UAT), 1 abonnement, 1 droit de lecture, 26 catégories, 10 éditeurs et 12 profils d’auteur. Le catalogue UAT comprend 6 livres publiés tous éligibles Pass, 6 éditions de presse gratuites, 6 éditions de magazines (2 gratuites, 4 payantes éligibles Pass) et 2 livres en état éditorial non publié. `pnpm lint` et `pnpm typecheck` réussissent ; `pnpm build` reste bloqué par Turbopack sur `binding to a port — Operation not permitted (os error 1)` lors du traitement CSS.

Branche Neon `quiosk-uat-v1` (`br-billowing-shape-bdweawp9`) du projet `quiosk` (`floral-smoke-56078121`), endpoint `ep-fancy-brook-bdrfi3nl`, base `neondb` vérifiés par l’API Neon avant écriture. Connexions poolée et directe configurées dans `.env.uat` privé, sans identifiants dans Git. La branche `development` n’a pas été modifiée ; une première invocation de `pnpm db` sans chargement correct de `.env.uat` a seulement constaté qu’aucune migration n’y était en attente. La relance sur l’endpoint UAT vérifié n’a trouvé aucune migration en attente.

`pnpm uat` exécuté deux fois avec succès (idempotence) ; `pnpm test` : 6/6 ; `pnpm test:uat` : accepté. Les médias Cloudinary ont été créés ou réutilisés par le provisionnement. Comptages SQL réels sur UAT : 54 médias, 36 publications, 14 éditions, 85 utilisateurs, 1 abonnement, 1 droit de lecture, 26 catégories, 10 éditeurs, 12 profils d’auteur. Ces totaux incluent les données héritées de la branche parente. Parmi eux, 17 publications et 4 utilisateurs portent le marqueur UAT : 6 livres publiés, 3 magazines et 6 éditions, dont 2 gratuites, ainsi que 6 éditions de presse gratuites. Les publications UAT comprennent aussi 2 états éditoriaux non publiés.

`pnpm lint` et `pnpm typecheck` réussissent. `pnpm build` échoue dans cet environnement : Turbopack ne peut pas créer un processus lié à un port (`Operation not permitted`) lors du traitement CSS. Un serveur `next dev` du même dépôt était déjà actif sur le port 3000 ; un second démarrage a été refusé par Next. Son environnement de base n’étant pas attesté UAT, la page d’accueil, Le Kiosque, Le Comptoir et le lecteur PDF **ne sont pas validés sur la base UAT**. C’est le blocage restant pour la recette navigateur ; aucune URL Vercel UAT n’a été vérifiée.

## Préparation et configuration

Suivre [UAT-SETUP.md](../UAT-SETUP.md). La cible doit être une branche Neon UAT isolée, vérifiée explicitement avant `pnpm db:deploy` et `pnpm uat`. Les variables privées ne doivent pas entrer dans Git. Le catalogue de démonstration est généré par `pnpm uat:content`, puis provisionné par `pnpm uat` sur cette seule cible.

Sur Vercel, configurer un environnement de test dédié avec `APP_ENV=uat`, `DATABASE_URL` poolée et `DIRECT_URL` directe pointant vers cette même branche, `BETTER_AUTH_URL` égal à l'URL HTTPS réelle, `BETTER_AUTH_SECRET`, `AUTH_DEV_MAILBOX=0`, les variables Cloudinary, et les variables Resend (`RESEND_API_KEY`, `EMAIL_FROM`) pour les flux email. Protéger l'accès au déploiement et vérifier `noindex`. Activer `ENABLE_UAT_PAYMENTS=true` uniquement sur l'environnement UAT isolé pour le simulateur ; ce n'est jamais un paiement réel.

## Validation requise

Exécuter `pnpm test:uat` sur la base UAT et `pnpm test:uat:browser` avec `UAT_BASE_URL`, les identifiants réels des publications **et éditions** (`UAT_PRESS_ID`, `UAT_PRESS_ISSUE_ID`, `UAT_MAGAZINE_ID`, `UAT_MAGAZINE_ISSUE_ID`, `UAT_PAID_ID`), les identifiants lecteur privés et une commande en attente `UAT_PENDING_ORDER_ID`. Vérifier la connexion, les médias Cloudinary, les PDF autorisés/refusés, la reprise et les marque-pages invités, la synchronisation, la confidentialité du navigateur partagé et le paiement simulé persistant. La suite saute les scénarios dont les variables manquent : un passage vert avec des tests ignorés ne valide pas la recette.

La livraison client reste bloquée jusqu'à la réussite de ces contrôles sur l'URL déployée. Aucun lancement V2 ou fusion automatique n'est inclus.
