# Quiosk V1 — état de validation (20 décembre 2026)

## Implémenté dans cette passe

- Politique serveur commune pour publications et éditions : visibilité, aperçu séparé, achat, Pass éligible et compte actif.
- Quota Découverte limité à 20 contenus distincts par période, sérialisé par verrou transactionnel et comptabilisé dans `PassReading`.
- Lecteur, livraison PDF, progression, marque-pages, achats d’édition et bibliothèque reliés à l’identifiant d’édition.
- Fichiers téléversés marqués du propriétaire et de l’usage ; contrôle avant rattachement et refus de réutiliser un document complet comme aperçu.
- Commandes : montant calculé côté serveur pour les éditions, note de vérification obligatoire, confirmation transactionnelle et journal d’audit.
- Le Pouls : filtres glissants 7/30/90 jours et distinction des montants publications/Pass.

## Vérifications effectuées

- Cibles `DATABASE_URL` et `DIRECT_URL` : même hôte logique Neon et base `neondb`, en variantes poolée/directe ; **la branche `development` a été confirmée via les endpoints Neon**.
- `prisma migrate status` : huit migrations initiales présentes ; neuvième migration additive appliquée après vérification de l’endpoint `development`, statut à jour.
- Cloudinary : ping réussi, PDF de développement téléversé, URL publique refusée (404), URL authentifiée signée accessible (200), ressource temporaire supprimée. Aucun secret ni URL du document n’est conservé ici.
- `pnpm lint` : réussi après correction.
- `pnpm typecheck` : réussi.
- `pnpm test` : 6/6 réussis.
- `pnpm build` : réussi après correction de la directive serveur.
- `pnpm test:auth` : réussi.
- `pnpm format:check` : échec, plusieurs fichiers préexistants non formatés (notamment le worker PDF) ; fichiers modifiés formatés.
- `pnpm test:admin` : non exécuté ; `next dev` existant verrouille le répertoire de build.

## Restant avant une V1 démontrable

- Exécuter les parcours A–G avec fixtures dédiées après migration, sans reset ni seed.
- Valider les scénarios de sécurité et le quota contre la base migrée ; exécuter la suite administration.
- Compléter les formulaires auteur (catégorie, prix proposé, édition des soumissions), l’interface de confirmation et les contrôles de fichiers côté UI.
- Vérifier en navigateur l’accès aux éditions gratuites depuis Le Kiosque et les états d’interface avec les composants de design.

**Cette passe ne constitue pas une validation complète de V1 et ne doit pas être déployée avant les parcours E2E.**
