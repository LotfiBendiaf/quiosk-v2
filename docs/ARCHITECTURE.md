# Architecture

Next.js App Router, React, TypeScript strict, Tailwind 4 et pnpm. `src/app` : routes et boundaries ; `src/components/ui` : primitives ; `src/components/layout` : enveloppe globale ; `src/components/shared` : composants éditoriaux ; `src/features` : futurs domaines ; `src/server` : futures opérations serveur ; `src/lib` : utilitaires ; `src/config` : configuration. Server Components par défaut. Aucune donnée métier persistée en Phase 1.

Préparation des intégrations, sans installation prématurée : Neon PostgreSQL + Prisma dans `src/server/db`, Better Auth dans `src/server/auth`, stockage privé des publications et URL signées dans `src/server/storage`, Cloudinary pour les couvertures publiques, adaptateurs de paiement et e-mails transactionnels dans `src/server/integrations`. Définir les contrats, politiques d'accès et variables d'environnement en Phase 2. Déploiement Vercel standard, Node >=20.9 requis par Next 16.5.1.

## Phase 3

`src/server/db.ts` centralise le client Prisma et l’adaptateur Neon ; `src/server/catalog.ts` effectue les requêtes publiques filtrées et paginées ; `src/server/auth.ts` configure Better Auth ; `src/server/authorization.ts` centralise les vérifications de session et rôle. Le catalogue fictif de `src/data/catalog.ts` reste uniquement la source du seed et des contrats de présentation. Les données privées ne sont pas mises en cache entre utilisateurs.

## UI standardization

Server-rendered catalogue routes use Next.js Form for GET navigation and route-level loading boundaries. Better Auth request forms remain isolated client components. Radix-based shadcn primitives are local source; Sonner is mounted once in the server root layout through a small client component.

## Visibilité des éditions

Une URL publique de numéro n'est résolue que si le numéro **et** son titre parent sont `PUBLISHED`. La page `/publications/[slug]/editions/[editionSlug]` ne donne accès à aucun fichier protégé. Les aperçus restent sous l'administration. Le Kiosque du Jour affiche les derniers numéros de presse éligibles ; les titres sans numéro publié ont un état vide. L'achat, l'abonnement et la lecture numérique restent hors périmètre.

## Phase 4.5

Better Auth conserve l'authentification et les sessions ; Prisma conserve les rôles, suspensions et candidatures auteurs. Les pages d'administration sont des Server Components, les formulaires de confirmation utilisent `useActionState` et AlertDialog. Les filtres GET utilisent `next/form`. Les transactions de gestion assurent la cohérence rôle/profil et l'audit, tandis que les helpers d'autorisation relisent l'état actif à chaque accès protégé.
