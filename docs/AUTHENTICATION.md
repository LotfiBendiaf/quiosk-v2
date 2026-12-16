# Authentification — phase 3

Better Auth 1.7.30 utilise l’adaptateur Prisma et la route `/api/auth/[...all]`. Inscription par e-mail et mot de passe (12 caractères minimum), confirmation d’adresse, connexion, déconnexion et réinitialisation sont prévues. Les courriels transactionnels requièrent `RESEND_API_KEY` et `EMAIL_FROM`. Sans ces paramètres, l’envoi échoue explicitement ; aucune vérification fictive n’est accordée. `BETTER_AUTH_SECRET` doit être aléatoire et compter au moins 32 caractères ; `BETTER_AUTH_URL` doit correspondre à l’origine publique. Les origines de confiance sont limitées à cette origine. Pas d’OAuth configuré.

Le rôle `READER` est la valeur par défaut en base. Seul un administrateur autorisé pourra attribuer `AUTHOR` ou `ADMIN` lors d’un futur workflow privé ; aucun formulaire public ne modifie le rôle. Les helpers serveur sont dans `src/server/authorization.ts`. Les comptes existants restent propriétaires de leurs favoris via l’ID de session serveur.
