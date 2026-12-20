# Recette client Quiosk V1

## État du déploiement

- URL UAT : non disponible. Aucun projet Vercel ni cible Neon UAT isolée n'a été confirmé.
- Ne pas communiquer le serveur local comme environnement de recette.
- Ne pas exécuter de migration ou de seed sur la base de développement existante.

## Configuration de l'environnement

Créer une branche/base Neon **isolée pour UAT**, identifier explicitement sa cible, puis configurer sur Vercel les variables de `.env.example` sans stocker leurs valeurs dans Git. `DATABASE_URL` doit pointer vers la connexion poolée UAT et `DIRECT_URL` vers la connexion directe **de la même base UAT**. Définir `APP_ENV=uat`, `BETTER_AUTH_URL` avec l'URL HTTPS réelle, `AUTH_DEV_MAILBOX=0` et `ENABLE_UAT_PAYMENTS=false` tant que le simulateur de paiement n'est pas disponible. Configurer Resend avec une identité expéditrice autorisée. Les dossiers Cloudinary sont séparés par `APP_ENV` pour les nouveaux uploads. Activer la protection d'accès Vercel pour le déploiement UAT et vérifier l'en-tête/les métadonnées `noindex` avant partage.

Après vérification explicite des deux URL Neon UAT, appliquer `pnpm db:deploy`. Ne jamais lancer `pnpm db:seed` sur une cible non confirmée. Aucun jeu de données UAT isolé n'est encore installé.

## Catalogue et comptes

Le catalogue de démonstration demandé (presse, livres, magazines, aperçus et PDF complets originaux) reste à produire et à charger dans la base UAT. Les comptes lecteur, abonné, auteur et administrateur ne sont pas encore créés ; leurs identifiants doivent être transmis hors dépôt. Aucune inscription administrateur publique ne doit être ajoutée.

## Paiements et scénarios client

La confirmation manuelle par administrateur demeure le seul mécanisme opérationnel. Le simulateur UAT n'est pas disponible : ne pas activer `ENABLE_UAT_PAYMENTS`. Aucun paiement réel ni donnée de carte ne doit être demandé pour la recette tant que le workflow test autorisé n'est pas déployé.

Parcours à vérifier après déploiement : connexion ; kiosque et lecture gratuite ; aperçu payant et refus du document complet ; commande et confirmation administrative ; reprise de lecture et favoris ; Pass et quotas ; soumission et modération d'auteur ; création/publication administrative ; accès croisés et comptes suspendus.

## Résultats et limites

Résultats locaux du 20 décembre 2026 : `pnpm lint` réussi, `pnpm typecheck` réussi, `pnpm format` réussi, `pnpm test` réussi trois fois (6 tests à chaque passage), `pnpm build` réussi. La suite Playwright administrative n'a pas été exécutée : `ADMIN_TEST_DEVELOPMENT` est absent et elle modifie la base ; aucune cible de test isolée n'a été confirmée. La nouvelle suite d'acceptation MVP n'existe pas encore et n'a pas été exécutée. Cette version n'est pas encore une recette client déployée. Limites majeures : absence de cible UAT confirmée, de catalogue et comptes de démonstration, de simulateur de paiement et d'URL publique. Les uploads PDF transitent encore par le serveur et sont limités à 50 Mo ; la limite réelle Vercel doit être vérifiée et un upload direct signé Cloudinary sera requis pour les documents dépassant cette limite.

## Avant production

Valider les droits des documents et couvertures, les flux email, les sauvegardes et la restauration, la protection d'accès UAT, les limites d'upload, les tests d'acceptation complets et les procédures de paiement réel. Conserver les environnements et leurs secrets strictement séparés.
