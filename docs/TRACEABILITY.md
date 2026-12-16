# Traçabilité de la maquette — Phase 2

La maquette est une preuve fonctionnelle, pas une source de données métier confirmées. Les titres, prix et couvertures sont démonstratifs.

| Exigence | Route | Statut |
|---|---|---|
| Vitrine éditoriale et navigation responsive | `/` | Implémenté |
| Presse, catégories et découverte | `/kiosque` | Vitrine et filtres implémentés ; lecture différée |
| Livres et magazines, recherche, tri et catégories | `/comptoir` | Vitrine et filtres implémentés ; achat différé |
| Fiches et suggestions liées | `/publications/[slug]` | Implémenté ; extrait différé |
| Recherche multi-type | `/recherche` | Implémenté sur les données de démonstration |
| Salon personnel | `/salon` | Invitation uniquement ; authentification et historique différés |
| Pass | `/pass` | Comparaison indicative ; souscription différée |
| Espace auteurs | `/auteurs` | Information uniquement ; dépôt différé |
| Paiement, propriété, lecteur, hors-ligne, droits, administration | — | Différés |
| Sélection « À découvrir cette semaine » | — | Proposition UX data-driven, non affichée faute de validation éditoriale |

À confirmer : prix et quotas du Pass (1 500 DZD / 20 lectures ; 3 500 DZD / illimité), catalogue partenaire, hors-ligne, prix des publications, conditions d’achat, éditions réelles et droits associés.

## Phase 3
Le catalogue public passe sur Prisma avec restriction `PUBLISHED`, recherche et filtres côté serveur. La création de compte, la session et les favoris persistants sont câblés mais non validés bout en bout sans Neon/Resend. Les sections bibliothèque et abonnement restent vides. Les titres, couvertures et prix du seed demeurent démonstratifs.
