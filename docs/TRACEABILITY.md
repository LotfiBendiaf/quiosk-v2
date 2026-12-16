# Traçabilité de la maquette
Statuts : **coquille** = page et direction visuelle ; **prévu** = aucun comportement métier en Phase 1 ; **différé** = dépend de règles ou services externes.

| Exigence fonctionnelle | Route proposée | Module | Statut |
|---|---|---|---|
| Accueil, résumé des trois espaces | `/` | `features/home` | coquille |
| Presse gratuite, éditions, catégories | `/kiosque` | `features/press` | coquille ; lecture prévue |
| Livres et magazines, filtres, prix | `/comptoir` | `features/catalog` | coquille ; filtres/prix prévus |
| Extrait du premier chapitre | `/lire/[publicationId]` | `features/reader` | prévu |
| Achat à l'unité et propriété | `/commande/[publicationId]` | `features/checkout` | différé |
| CIB, Edahabia, BaridiMob, confirmation | `/commande/[publicationId]` | `features/payments` | différé |
| Bibliothèque personnelle | `/salon` | `features/library` | coquille ; données prévues |
| Lecteur, chapitres, progression | `/lire/[publicationId]` | `features/reader` | prévu |
| Taille du texte, mode nuit, favoris | `/lire/[publicationId]` | `features/reader` | prévu |
| Verrouillage des droits | `/lire/[publicationId]` | `features/entitlements` | différé |
| Pass et accès au catalogue | `/pass` | `features/subscriptions` | coquille ; règles différées |
| Auteur : dépôt, titre, type, prix | `/auteurs` | `features/publishing` | coquille ; dépôt différé |
| Auteur : mes titres et statut | `/auteurs/titres` | `features/publishing` | prévu |
| Auteur : ventes, lectures, revenus | `/auteurs/statistiques` | `features/author-analytics` | différé |
| Le pouls : KPI, tunnel, ventes, clients | `/admin/pouls` | `features/admin-analytics` | différé, route non exposée |
