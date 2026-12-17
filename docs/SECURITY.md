# Sécurité — phase 3

Phase 3.2 : les liens de vérification et de réinitialisation sont conservés seulement dans un fichier local ignoré lorsque `AUTH_DEV_MAILBOX=1` et que `NODE_ENV` n'est pas `production`. Sans Resend en production, l'envoi échoue explicitement. Le rôle interne n'est pas inclus dans la réponse de session publique constatée lors du test. Le script de bootstrap admin exige une adresse explicitement désignée, un compte vérifié et une confirmation textuelle ; il n'est jamais appelé automatiquement.

Les requêtes du catalogue imposent `PUBLISHED` côté serveur, y compris l’accès direct par slug. Les favoris utilisent l’identité de session côté serveur et une clé composée `(userId, publicationId)` ; aucun identifiant utilisateur envoyé par le navigateur n’est accepté. Les routes privées doivent appeler `requireAuth` ou un helper de rôle près des données. La connexion n’est pas simulée quand la base ou les secrets manquent. Better Auth gère les jetons, les cookies, les contrôles d’origine et CSRF ; une limite de 10 requêtes/minute est configurée. En déploiement multi-instance, remplacer le stockage mémoire de la limitation par un stockage partagé.

À faire avant mise en production : tests d’intégration contre une base de développement, revue des paramètres Resend et d’origine, politique de conservation des données et supervision des erreurs.

## Contrôle du 16 décembre 2026

Les URL de base restent dans `.env` ignoré par Git. La configuration Prisma échoue désormais explicitement si `DIRECT_URL` manque. Le runtime utilise seulement `DATABASE_URL` poolée ; le seed et les migrations utilisent la connexion directe. Les parcours authentifiés demeurent non validés de bout en bout faute de secret Better Auth et de configuration Resend.

## Transitions éditoriales

L'action de changement de statut exige une session administrateur, valide l'état source et cible, effectue une mise à jour conditionnelle et écrit l'audit dans la même transaction. La migration d'audit reste à appliquer après vérification de la cible de développement.
