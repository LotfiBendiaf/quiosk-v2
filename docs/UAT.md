# Recette client Quiosk V1

## État vérifié

Le déploiement client n'est **pas validé** : aucune URL Vercel UAT ni exécution des parcours navigateur sur cette URL n'a été confirmée. La branche Neon UAT `quiosk-uat-v1` (`br-billowing-shape-bdweawp9`, parent `development`) a été créée, mais ni migrée ni provisionnée. La branche Neon `development` n'est pas une cible UAT. Ne pas appliquer de migrations ou de seed à cette branche.

## Préparation et configuration

Suivre [UAT-SETUP.md](../UAT-SETUP.md). La cible doit être une branche Neon UAT isolée, vérifiée explicitement avant `pnpm db:deploy` et `pnpm uat`. Les variables privées ne doivent pas entrer dans Git. Le catalogue de démonstration est généré par `pnpm uat:content`, puis provisionné par `pnpm uat` sur cette seule cible.

Sur Vercel, configurer un environnement de test dédié avec `APP_ENV=uat`, `DATABASE_URL` poolée et `DIRECT_URL` directe pointant vers cette même branche, `BETTER_AUTH_URL` égal à l'URL HTTPS réelle, `BETTER_AUTH_SECRET`, `AUTH_DEV_MAILBOX=0`, les variables Cloudinary, et les variables Resend (`RESEND_API_KEY`, `EMAIL_FROM`) pour les flux email. Protéger l'accès au déploiement et vérifier `noindex`. Activer `ENABLE_UAT_PAYMENTS=true` uniquement sur l'environnement UAT isolé pour le simulateur ; ce n'est jamais un paiement réel.

## Validation requise

Exécuter `pnpm test:uat` sur la base UAT et `pnpm test:uat:browser` avec `UAT_BASE_URL`, les identifiants réels des publications **et éditions** (`UAT_PRESS_ID`, `UAT_PRESS_ISSUE_ID`, `UAT_MAGAZINE_ID`, `UAT_MAGAZINE_ISSUE_ID`, `UAT_PAID_ID`), les identifiants lecteur privés et une commande en attente `UAT_PENDING_ORDER_ID`. Vérifier la connexion, les médias Cloudinary, les PDF autorisés/refusés, la reprise et les marque-pages invités, la synchronisation, la confidentialité du navigateur partagé et le paiement simulé persistant. La suite saute les scénarios dont les variables manquent : un passage vert avec des tests ignorés ne valide pas la recette.

La livraison client reste bloquée jusqu'à la réussite de ces contrôles sur l'URL déployée. Aucun lancement V2 ou fusion automatique n'est inclus.
