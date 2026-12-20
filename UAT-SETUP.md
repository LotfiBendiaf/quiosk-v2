# Démonstration UAT

`pnpm uat:content` crée localement les couvertures originales SVG, les PDF complets (7 pages) et les aperçus distincts (2 pages). Les fichiers produits sont ignorés par Git. Aucun contenu de la maquette n'est repris.

Provisionner une base Neon **isolée**, déjà migrée, et renseigner les variables de `.env.example` dans un fichier privé. `UAT_CONFIRM` doit reprendre exactement `uat:<hôte>/<nom de base>`. Le script refuse une cible identique à `DATABASE_URL` ou `DIRECT_URL`, une cible sans marqueur `uat`/`test`, ou un nom réel de base différent. Vérifier manuellement l'identité de la branche Neon avant toute migration ou seed. Ne jamais exécuter `pnpm uat` sur la base de développement.

`pnpm uat` synchronise sans suppression le catalogue, les médias Cloudinary, quatre comptes dédiés et leurs données de lecture. Les PDF complets et aperçus sont livrés en mode Cloudinary `authenticated`, les couvertures en mode public. Les identifiants sont lus des variables privées et ne sont pas affichés. `pnpm test:uat` vérifie les parcours et exige la même cible isolée. Le simulateur de paiement reste désactivé tant que `ENABLE_UAT_PAYMENTS=true` n'est pas défini ; il exige aussi `APP_ENV=uat`, un compte UAT et une exécution hors production. Toute transaction simulée porte la référence `UAT-SIMULATED:` et ne constitue pas un paiement réel.

Sur Vercel, utiliser les variables Cloudinary et Better Auth de l'environnement cible. La route d'upload actuelle transmet les fichiers via le serveur et limite les PDF à 50 Mo ; vérifier la limite de taille des requêtes Vercel avant une démonstration avec des documents plus volumineux. Les PDF générés pour cette UAT restent de petite taille.
