# Sécurité — phase 3

Les requêtes du catalogue imposent `PUBLISHED` côté serveur, y compris l’accès direct par slug. Les favoris utilisent l’identité de session côté serveur et une clé composée `(userId, publicationId)` ; aucun identifiant utilisateur envoyé par le navigateur n’est accepté. Les routes privées doivent appeler `requireAuth` ou un helper de rôle près des données. La connexion n’est pas simulée quand la base ou les secrets manquent. Better Auth gère les jetons, les cookies, les contrôles d’origine et CSRF ; une limite de 10 requêtes/minute est configurée. En déploiement multi-instance, remplacer le stockage mémoire de la limitation par un stockage partagé.

À faire avant mise en production : tests d’intégration contre une base de développement, revue des paramètres Resend et d’origine, politique de conservation des données et supervision des erreurs.
