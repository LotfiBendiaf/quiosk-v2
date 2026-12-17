export type PublicationType = 'livre' | 'magazine' | 'presse';
export type Author = { id: string; name: string };
export type Publisher = { id: string; name: string };
export type Category = { id: string; name: string };
export type Publication = {
  id: string;
  slug: string;
  title: string;
  type: PublicationType;
  category: Category;
  description: string;
  image: string;
  author?: Author;
  publisher?: Publisher;
  priceMinor?: number;
  currency?: 'DZD';
  language: 'fr';
  publishedAt?: string;
  format?: string;
  passEligible?: boolean;
};
export type EditorialCollection = {
  id: string;
  title: string;
  publicationIds: string[];
};
export type SubscriptionPlan = {
  id: string;
  name: string;
  priceMinor?: number;
  currency: 'DZD';
  benefits: string[];
  pending: boolean;
};
const category = (id: string, name: string): Category => ({ id, name });
const author = (id: string, name: string): Author => ({ id, name });
const publisher = (id: string, name: string): Publisher => ({ id, name });
const books: Publication[] = [
  {
    id: 'b1',
    slug: 'les-rues-d-alger',
    title: 'Les Rues d’Alger',
    type: 'livre',
    category: category('roman', 'Roman'),
    description:
      'Un roman de ville et de mémoire, imaginé pour cette vitrine de démonstration.',
    image: '/demo-covers/les-rues-d-alger.svg',
    author: author('a1', 'A. Belkacem'),
    priceMinor: 120000,
    currency: 'DZD',
    language: 'fr',
    format: 'Numérique',
  },
  {
    id: 'b2',
    slug: 'memoire-de-la-mediterranee',
    title: 'Mémoire de la Méditerranée',
    type: 'livre',
    category: category('essai', 'Essai'),
    description:
      'Une traversée éditoriale des rives méditerranéennes, titre de démonstration.',
    image: '/demo-covers/memoire-de-la-mediterranee.svg',
    publisher: publisher('p1', 'Éditions Carthage'),
    priceMinor: 250000,
    currency: 'DZD',
    language: 'fr',
    format: 'Numérique',
  },
  {
    id: 'b3',
    slug: 'le-voyage-de-yasmine',
    title: 'Le Voyage de Yasmine',
    type: 'livre',
    category: category('jeunesse', 'Jeunesse'),
    description:
      'Un voyage illustré à découvrir, présenté ici à titre de démonstration.',
    image: '/demo-covers/le-voyage-de-yasmine.svg',
    author: author('a2', 'N. Haddad'),
    priceMinor: 90000,
    currency: 'DZD',
    language: 'fr',
    format: 'Numérique',
  },
];
const magazines: Publication[] = [
  {
    id: 'm1',
    slug: 'culture-et-societe',
    title: 'Culture et Société',
    type: 'magazine',
    category: category('culture', 'Culture'),
    description: 'Regards sur les idées et les créations contemporaines.',
    image: '/demo-covers/culture-et-societe.svg',
    publisher: publisher('p2', 'Quiosk · démonstration'),
    priceMinor: 60000,
    currency: 'DZD',
    language: 'fr',
  },
  {
    id: 'm2',
    slug: 'eco-maghreb',
    title: 'Éco Maghreb',
    type: 'magazine',
    category: category('economie', 'Économie'),
    description: 'Une proposition de magazine sur les initiatives économiques.',
    image: '/demo-covers/eco-maghreb.svg',
    priceMinor: 80000,
    currency: 'DZD',
    language: 'fr',
  },
  {
    id: 'm3',
    slug: 'sciences-aujourdhui',
    title: 'Sciences Aujourd’hui',
    type: 'magazine',
    category: category('sciences', 'Sciences'),
    description: 'Idées et découvertes pour les lecteurs curieux.',
    image: '/demo-covers/sciences-aujourdhui.svg',
    priceMinor: 70000,
    currency: 'DZD',
    language: 'fr',
  },
];
const pressData: [string, string, string, string][] = [
  [
    'journal-du-jour',
    'Journal du Jour',
    'Presse quotidienne',
    'Repères et regards sur la journée.',
  ],
  [
    'edition-regionale',
    'Édition Régionale',
    'Actualité',
    'Reportages et analyses de proximité.',
  ],
  ['flash-sport', 'Flash Sport', 'Sport', 'Résultats et entretiens sportifs.'],
  ['eco-du-matin', 'Éco du Matin', 'Économie', 'Marchés et entreprises.'],
  [
    'culture-express',
    'Culture Express',
    'Culture',
    'Livres, cinéma et musique.',
  ],
  ['sante-pratique', 'Santé Pratique', 'Santé', 'Conseils et prévention.'],
];
export const publications: Publication[] = [
  ...books,
  ...magazines,
  ...pressData.map(([slug, title, cat, description], i) => ({
    id: `p${i + 1}`,
    slug,
    title,
    type: 'presse' as const,
    category: category(cat.toLowerCase().replaceAll(' ', '-'), cat),
    description,
    image: `/demo-covers/${slug}.svg`,
    language: 'fr' as const,
  })),
];
export const collections: EditorialCollection[] = [
  {
    id: 'decouvrir',
    title: 'À découvrir cette semaine',
    publicationIds: ['b1', 'b3', 'm1'],
  },
];
export const plans: SubscriptionPlan[] = [
  {
    id: 'gratuit',
    name: 'Gratuit',
    currency: 'DZD',
    benefits: [
      'Presse quotidienne gratuite (lecture à venir)',
      'Extraits de publications (à venir)',
      'Achats à l’unité (à venir)',
    ],
    pending: true,
  },
  {
    id: 'decouverte',
    name: 'Découverte',
    priceMinor: 150000,
    currency: 'DZD',
    benefits: [
      '20 lectures par mois — quota indicatif',
      'Catalogue partenaire à définir',
    ],
    pending: true,
  },
  {
    id: 'illimite',
    name: 'Illimité',
    priceMinor: 350000,
    currency: 'DZD',
    benefits: [
      'Lecture illimitée du catalogue partenaire — proposition',
      'Lecture hors ligne mobile — envisagée',
    ],
    pending: true,
  },
];
export const formatCurrency = (minor: number, currency: 'DZD' = 'DZD') =>
  new Intl.NumberFormat('fr-DZ', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(minor / 100);
export const findPublication = (slug: string) =>
  publications.find((p) => p.slug === slug);
