# Design system Quiosk

Direction : Contemporary Literary Luxury. Palette centralisée dans `src/app/globals.css` et exposée aux classes Tailwind 4 via `@theme inline`. Ink #1A0E12, Burgundy #241318, Wine #4A2A30, Copper #B87333, Champagne #E8B98A, Ivory #F6ECE2, Rose #C8A99F ; success #86B59A, warning #E2B66D, error #E28B8B, information #91A9C5. Variables sémantiques shadcn (`background`, `foreground`, `card`, `primary`, etc.) mappées aux mêmes sources.

Cormorant Garamond pour les titres, Inter pour l'interface, via `next/font`. Hiérarchie fluide, grille mobile-first, surfaces de lecture ivoire, contraste de focus champagne et réduction des animations selon préférence système.

Composants : BrandLogo, Container, Eyebrow, EditorialHeading, SectionHeading, PrimaryButton, SecondaryButton, PublicationCover, PublicationCard, PressCard, PriceDisplay, ReadingProgress, EmptyState, LoadingState, StatusBadge, FormField. `Button` est une primitive shadcn-style avec CVA ; le dialogue de démonstration compose Radix Dialog. Vitrine : `/design-system`, inaccessible en production.

## Phase 3.3 primitives

The Radix-based shadcn registry is configured in `components.json`. Its locally owned primitives live in `src/components/ui/`; brand colors map to semantic Tailwind tokens in `src/app/globals.css`. Cormorant Garamond and Inter remain the editorial and operational fonts. Only components used by current flows or the development showcase should be installed.

## Alignement avec la maquette A

La maquette dans `references/client-maquette/` est la référence visuelle, non une source de données métier. Les couleurs sont centralisées dans `src/app/globals.css` et les dégradés `--primary-gradient` et `--progress-gradient` ne doivent pas être dupliqués. Les actions principales utilisent le `Button` partagé (dégradé cuivre, texte sombre, forme pilule) ; les actions secondaires utilisent `variant="secondary"`. Les cartes éditoriales ont un fond bordeaux, une bordure lie-de-vin, un rayon de 20 px et un espacement de 24 px sur grand écran. Les titres et prix utilisent Cormorant Garamond, les commandes Inter. Toute nouvelle liste doit rester lisible à 320 px, sans texte ni action débordant de sa carte.
