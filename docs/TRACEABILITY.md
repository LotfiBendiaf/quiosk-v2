# Traçabilité de la maquette — Phase 2

La maquette est une preuve fonctionnelle, pas une source de données métier confirmées. Les titres, prix et couvertures sont démonstratifs.

| Exigence                                                         | Route                  | Statut                                                                  |
| ---------------------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------- |
| Vitrine éditoriale et navigation responsive                      | `/`                    | Implémenté                                                              |
| Presse, catégories et découverte                                 | `/kiosque`             | Vitrine et filtres implémentés ; lecture différée                       |
| Livres et magazines, recherche, tri et catégories                | `/comptoir`            | Vitrine et filtres implémentés ; achat différé                          |
| Fiches et suggestions liées                                      | `/publications/[slug]` | Implémenté ; extrait différé                                            |
| Recherche multi-type                                             | `/recherche`           | Implémenté sur les données de démonstration                             |
| Salon personnel                                                  | `/salon`               | Invitation uniquement ; authentification et historique différés         |
| Pass                                                             | `/pass`                | Comparaison indicative ; souscription différée                          |
| Espace auteurs                                                   | `/auteurs`             | Information uniquement ; dépôt différé                                  |
| Paiement, propriété, lecteur, hors-ligne, droits, administration | —                      | Différés                                                                |
| Sélection « À découvrir cette semaine »                          | —                      | Proposition UX data-driven, non affichée faute de validation éditoriale |

À confirmer : prix et quotas du Pass (1 500 DZD / 20 lectures ; 3 500 DZD / illimité), catalogue partenaire, hors-ligne, prix des publications, conditions d’achat, éditions réelles et droits associés.

## Phase 3

Phase 3.2 : boîte de courriel de test strictement locale, procédure manuelle de promotion d'un compte vérifié, scénario d'intégration HTTP dédié. Livraison Resend réelle non validée faute de configuration. Les routes auteur et administration ne sont pas encore implémentées ; leurs contrôles d'accès doivent être testés lors de leur création.

Validation du 17 décembre : scénario HTTP d'authentification réussi sur Neon développement ; pages publiques principales répondent en HTTP 200, mais le rendu partiel empêche de conclure sur les états métier à partir du seul code HTTP. `pnpm lint` et `pnpm typecheck` réussissent ; `pnpm build` échoue sur l'interdiction système de liaison à un port dans Turbopack/PostCSS, `pnpm exec next build --webpack` réussit. Les tests de favoris multi-comptes, sessions expirées, filtres et statut de publication au niveau du contenu demeurent à compléter avant la phase 4.
Le catalogue public passe sur Prisma avec restriction `PUBLISHED`, recherche et filtres côté serveur. La création de compte, la session et les favoris persistants sont câblés mais non validés bout en bout sans Neon/Resend. Les sections bibliothèque et abonnement restent vides. Les titres, couvertures et prix du seed demeurent démonstratifs.

## Phase 3.1 — constat

Neon development confirmé par l’endpoint ; migration initiale et migration de biographie appliquées ; seed exécuté deux fois ; 12 titres publiés. Requêtes catalogue Prisma filtrées sur `PUBLISHED` ; aucun repli vers les tableaux de démonstration dans les requêtes publiques. Authentification interactive non exécutée : secrets absents.

Contrôles qualité : `pnpm lint` et `pnpm typecheck` réussis. `pnpm build` échoue dans Turbopack sur une interdiction système de liaison à un port durant le traitement CSS ; `pnpm exec next build --webpack` réussit. Tests HTTP visuels et parcours authentifiés non exécutés dans cet environnement.

## Phase 3.3

UI architecture audit: `docs/UI_AUDIT.md`; component policy: `docs/COMPONENT_GUIDELINES.md`; shadcn configuration: `components.json`; semantic tokens: `src/app/globals.css`; GET forms: search and Comptoir routes; route loading: App Router `loading.tsx` files.

## Phase 4.1 (partielle)

- Tableau de bord : métriques réelles via Prisma, mais migration d'audit nécessaire.
- Statuts : politique centralisée et validation de préparation ; audit transactionnel après migration.
- CRUD, éditions, référentiels, médias, comptes et tests d'intégration : non terminés.

### Phase 4.2

| Exigence                  | Implémentation                                      | Validation                                              |
| ------------------------- | --------------------------------------------------- | ------------------------------------------------------- |
| Migration audit           | `prisma/migrations/20261217120000_editorial_audit`  | Appliquée sur `development` ; table et volumes vérifiés |
| Création et édition       | Routes `nouveau`, `[id]`, action transactionnelle   | Typecheck et build ; intégration authentifiée à faire   |
| Aperçu privé              | Route `[id]/apercu` avec `requireAdmin`             | Typecheck ; essai navigateur à faire                    |
| Synchronisation catalogue | Invalidation des parcours publics et administratifs | Contrôle de code ; essai navigateur à faire             |
| Tests métier              | Politique de transition                             | Tests unitaires réussis ; scénarios E2E à faire         |

- Phase 4.3 : Category/Publisher → écrans d'administration, actions Zod transactionnelles, audit, contraintes restrictives ; publication → conversion DZD exacte et validation des références de couverture. Endpoint Neon de développement vérifié.

| Phase 4.4 — schéma des éditions | `prisma/migrations/20261218120000_issue_editorial_pricing` | Cible Neon development vérifiée ; zéro édition préexistante ; migration appliquée sans reset ni seed |
| Phase 4.4 — sécurité éditoriale | `src/app/administration/editions/actions.ts`, route publique d'édition | Contrôle de rôle, audit transactionnel, double statut publié et prix par numéro |

| Phase 4.4 — correction prix | `prisma/migrations/20261218140000_issue_price_nonnull` | CHECK non-null explicite appliqué sur Neon development sans reset ni seed |
| Phase 4.4 — Kiosque | `src/app/(storefront)/kiosque/page.tsx` | Catégories DB, filtre URL, dernier numéro par titre en requête bornée, dates futures exclues |

Phase 4.4 : le tri `prix` inclut les livres et les magazines ayant au moins une édition publique éligible ; les magazines sans édition éligible sont exclus de ce tri. Le prix d'un magazine est celui de sa dernière édition éligible (date décroissante, identifiant en départage). La visibilité des éditions est calculée selon `Africa/Algiers` sur les routes publiques ; les aperçus administratifs restent privés.

## Phase 4.5

- Comptes : `User.accountStatus`, routes `/administration/utilisateurs`, action `manageAccount`.
- Candidature : `/compte/devenir-auteur`, `AuthorProfile.approvalStatus`, action `applyAsAuthor`.
- Décision : `/administration/auteurs`, action `reviewAuthor`, audit atomique.
- Autorisation : `src/server/authorization.ts`, transaction de gestion dans `src/server/account-management.ts`.
- Acceptation : `tests/admin/authors-users.spec.ts` sur Neon development seulement.
