# Base de données — phase 3

Prisma 7.10.1, adaptateur Neon 7.10.1 et PostgreSQL. Le client généré est dans `src/generated/prisma`. `DATABASE_URL` doit être l’URL Neon poolée pour les requêtes ; `DIRECT_URL` est l’URL directe, réservée aux migrations. Les deux variables sont exclusivement serveur. Le schéma est dans `prisma/schema.prisma` ; la migration initiale SQL est dans `prisma/migrations`.

1. Créer une **base de développement distincte** dans Neon.
2. Copier `.env.example` vers `.env` et renseigner les URL de développement, la clé Better Auth (32 caractères minimum), l’URL publique et les paramètres Resend.
3. `pnpm db:validate && pnpm db:generate`.
4. Vérifier explicitement la cible de `DIRECT_URL`, puis `pnpm db:migrate`.
5. Pour charger les titres fictifs uniquement en développement : `ALLOW_DEMO_SEED=true pnpm db:seed`.

Ne jamais utiliser le seed sur une base de production. Les prix sont stockés en unités mineures et rattachés au titre ; un numéro de magazine/presse hérite du prix du titre dans cette phase. Ce choix devra être réexaminé avant la vente d’éditions individuelles. Les livres n’ont pas besoin de numéro. La classification d’accès est distincte du prix et ne constitue pas un droit de lecture.

Les futurs modèles (commandes, paiements, abonnements, droits, progression et revenus auteurs) sont volontairement exclus. Les profils d’auteurs sont liés à un compte approuvé ; les attributions fictives du seed ne créent pas de compte ni de droit d’auteur.
