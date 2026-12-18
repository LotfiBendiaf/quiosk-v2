import Link from 'next/link';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  EmptyState,
} from '@/components/shared/design';
import { getDb } from '@/server/db';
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

  const latestIssues = await getDb().publicationIssue.findMany({
    where: {
      status: 'PUBLISHED',
      publication: { status: 'PUBLISHED', type: 'PRESS' },
    },
    include: { publication: true },
    orderBy: { editionDate: 'desc' },
  });
  const latestByTitle = latestIssues.filter(
    (issue, index, all) =>
      all.findIndex((x) => x.publicationId === issue.publicationId) === index,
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
      {latestByTitle.length ? (
        <div className="grid gap-x-12 lg:grid-cols-2">
          {latestByTitle.map((issue) => (
            <Link
              key={issue.id}
              href={`/publications/${issue.publication.slug}/editions/${issue.slug}`}
              className="rounded-lg border p-5"
            >
              <img
                src={issue.coverImage || issue.publication.coverImage}
                alt=""
                className="mb-4 h-48 w-full object-contain"
              />
              <h2 className="font-serif text-2xl">
                {issue.publication.title} ·{' '}
                {issue.editionLabel || issue.issueNumber}
              </h2>
              <p>{issue.editionDate.toLocaleDateString('fr-DZ')} · Gratuit</p>
            </Link>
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
