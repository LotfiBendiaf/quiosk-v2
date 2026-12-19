# Authentification — phase 3

## Phase 3.2 — configuration locale

Le secret Better Auth est stocké uniquement dans `.env` ignoré. L'origine de développement est `http://localhost:3000`. Sans identifiants Resend, activer `AUTH_DEV_MAILBOX=1` en développement seulement : les liens de vérification et de réinitialisation sont écrits dans `.auth-dev-mailbox/messages.jsonl` (ignoré par Git, permissions restreintes). Aucun endpoint public ni journal de production n'expose ces liens. En production, l'absence de Resend fait échouer explicitement l'envoi ; configurer `RESEND_API_KEY` et `EMAIL_FROM` vérifiée avant tout lancement. Désactiver la boîte locale hors des tests.

`pnpm test:auth` exerce les parcours HTTP sur le serveur local et la base de développement avec un nouveau compte `@example.test`. Ne pas l'exécuter sur une base de production. Les comptes de test restent en base et doivent être retirés manuellement lors du nettoyage de l'environnement de développement.

Essai du 17 décembre : inscription, refus de connexion avant vérification, vérification via boîte locale, connexion, persistance de session, mise à jour du nom, demande et consommation du lien de réinitialisation, déconnexion et reconnexion réussis. La session publique n'expose ni mot de passe ni rôle interne. La livraison Resend réelle reste non testée. Les scénarios multi-comptes de propriété des favoris, sessions expirées et routes auteur/admin restent à automatiser ; ces dernières routes ne sont pas encore créées.

## Bootstrap administrateur (manuel uniquement)

1. Le propriétaire désigne explicitement l'adresse d'un compte existant et vérifié.
2. Vérifier que `DATABASE_URL` pointe vers la base voulue et que le compte a le rôle `READER`.
3. Exécuter `pnpm admin:bootstrap adresse@example.com PROMOTE:adresse@example.com` depuis un terminal privé.

Le script refuse un compte inexistant, non vérifié ou déjà doté d'un autre rôle. Aucun endpoint public, compte administrateur codé en dur ou exécution automatique n'est fourni. Ne jamais placer l'adresse désignée dans le dépôt.

Better Auth 1.7.30 utilise l’adaptateur Prisma et la route `/api/auth/[...all]`. Inscription par e-mail et mot de passe (12 caractères minimum), confirmation d’adresse, connexion, déconnexion et réinitialisation sont prévues. Les courriels transactionnels requièrent `RESEND_API_KEY` et `EMAIL_FROM`. Sans ces paramètres, l’envoi échoue explicitement ; aucune vérification fictive n’est accordée. `BETTER_AUTH_SECRET` doit être aléatoire et compter au moins 32 caractères ; `BETTER_AUTH_URL` doit correspondre à l’origine publique. Les origines de confiance sont limitées à cette origine. Pas d’OAuth configuré.

Le rôle `READER` est la valeur par défaut en base. Seul un administrateur autorisé pourra attribuer `AUTHOR` ou `ADMIN` lors d’un futur workflow privé ; aucun formulaire public ne modifie le rôle. Les helpers serveur sont dans `src/server/authorization.ts`. Les comptes existants restent propriétaires de leurs favoris via l’ID de session serveur.

## Vérification du 16 décembre 2026

`BETTER_AUTH_SECRET`, `RESEND_API_KEY` et `EMAIL_FROM` sont absents de l’environnement local. Inscription complète, connexion, déconnexion, persistance de session, courriel de vérification et réinitialisation ne peuvent donc pas être testés de bout en bout. L’envoi Resend est bloqué explicitement ; aucun courriel n’est simulé. Le rôle `READER` est la valeur par défaut du schéma Prisma ; le plugin admin Better Auth n’est pas activé et aucun champ de rôle public n’est déclaré. Les contrôles des routes privées, favoris et propriété ont été inspectés dans le code, sans test de session réel.

## Phase 4.5

L'inscription Better Auth crée toujours `READER`, même si le client injecte un champ `role`. Les rôles applicatifs et l'état auteur restent dans Prisma. L'accès aux fonctions protégées relit le compte depuis la base à chaque requête ; un compte suspendu perd cet accès même avec un ancien cookie. La suspension et la décision auteur révoquent les sessions. La restauration ne rétablit aucun rôle privilégié ; une nouvelle connexion est nécessaire.
