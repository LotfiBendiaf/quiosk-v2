import Link from 'next/link';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  EmptyState,
} from '@/components/shared/design';
import { PressCard } from '@/components/catalog/cards';
import { listPublications } from '@/server/catalog';
export const metadata = {
  title: 'Le Kiosque du Jour',
  description: 'Découvrez les éditions de presse présentées par Quiosk.',
};
const categories = [
  'Tous',
  'Actualité',
  'Presse quotidienne',
  'Sport',
  'Économie',
  'Culture',
  'Santé',
];
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}) {
  const { categorie } = await searchParams;
  const selected = categories.includes(categorie ?? '') ? categorie : 'Tous';
  const { items: press } = await listPublications(
    { categorie: selected },
    'presse',
  );
  return (
    <Container className="py-16 sm:py-24">
      <Eyebrow>Éditions de démonstration · Accès gratuit envisagé</Eyebrow>
      <EditorialHeading className="mt-6">
        Le Kiosque <em className="text-champagne">du Jour.</em>
      </EditorialHeading>
      <p className="mt-6 max-w-2xl text-rose">
        Une sélection de presse quotidienne à explorer. Les éditions réelles et
        la lecture numérique seront proposées ultérieurement.
      </p>
      <nav
        aria-label="Catégories de presse"
        className="my-12 flex flex-wrap gap-2"
      >
        {categories.map((c) => (
          <Link
            key={c}
            href={
              c === 'Tous'
                ? '/kiosque'
                : `/kiosque?categorie=${encodeURIComponent(c)}`
            }
            aria-current={selected === c ? 'page' : undefined}
            className={`rounded-full border px-4 py-2 text-sm ${selected === c ? 'border-champagne bg-champagne text-ink' : 'border-wine text-rose hover:text-ivory'}`}
          >
            {c}
          </Link>
        ))}
      </nav>
      {press.length ? (
        <div className="grid gap-x-12 lg:grid-cols-2">
          {press.map((p) => (
            <PressCard key={p.id} publication={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Aucune édition"
          description="Essayez une autre catégorie."
        />
      )}
    </Container>
  );
}
