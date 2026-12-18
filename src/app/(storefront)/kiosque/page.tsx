import Link from 'next/link';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  EmptyState,
  PublicationCover,
} from '@/components/shared/design';
import { getDb } from '@/server/db';
export const metadata = {
  title: 'Le Kiosque du Jour',
  description: 'Découvrez les éditions de presse présentées par Quiosk.',
};
const PAGE_SIZE = 12;
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string; page?: string }>;
}) {
  const params = await searchParams;
  const db = getDb();
  const categories = await db.category.findMany({
    where: {
      publications: {
        some: { publication: { type: 'PRESS', status: 'PUBLISHED' } },
      },
    },
    orderBy: [{ name: 'asc' }, { id: 'asc' }],
    select: { slug: true, name: true },
  });
  const selected = categories.find((c) => c.slug === params.categorie);
  const parsedPage = Number(params.page);
  const page =
    Number.isSafeInteger(parsedPage) && parsedPage > 0
      ? Math.min(parsedPage, 1000)
      : 1;
  const now = new Date();
  // Future-dated editions stay hidden until their edition date, even if marked PUBLISHED.
  const where = {
    type: 'PRESS' as const,
    status: 'PUBLISHED' as const,
    issues: {
      some: { status: 'PUBLISHED' as const, editionDate: { lte: now } },
    },
  };
  // Category relations use IDs, not slugs.
  const category = selected
    ? await db.category.findUnique({
        where: { slug: selected.slug },
        select: { id: true },
      })
    : null;
  const filter = {
    ...where,
    ...(category ? { categories: { some: { categoryId: category.id } } } : {}),
  };
  const [titles, count] = await Promise.all([
    db.publication.findMany({
      where: filter,
      orderBy: [{ title: 'asc' }, { id: 'asc' }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        issues: {
          where: { status: 'PUBLISHED', editionDate: { lte: now } },
          orderBy: [{ editionDate: 'desc' }, { id: 'desc' }],
          take: 1,
        },
      },
    }),
    db.publication.count({ where: filter }),
  ]);
  return (
    <Container className="py-16 sm:py-24">
      <Eyebrow>Éditions de démonstration · Accès gratuit envisagé</Eyebrow>
      <EditorialHeading className="mt-6">
        Le Kiosque <em className="text-champagne">du Jour.</em>
      </EditorialHeading>
      <p className="mt-6 max-w-2xl text-rose">
        Une sélection de presse quotidienne à explorer. La lecture numérique
        sera proposée ultérieurement.
      </p>
      <nav
        aria-label="Catégories de presse"
        className="my-12 flex flex-wrap gap-2"
      >
        {[{ slug: '', name: 'Tous' }, ...categories].map((c) => (
          <Link
            key={c.slug}
            href={
              c.slug
                ? `/kiosque?categorie=${encodeURIComponent(c.slug)}`
                : '/kiosque'
            }
            aria-current={
              (selected?.slug ?? '') === c.slug ? 'page' : undefined
            }
            className={`rounded-full border px-4 py-2 text-sm ${(selected?.slug ?? '') === c.slug ? 'border-champagne bg-champagne text-ink' : 'border-wine text-rose hover:text-ivory'}`}
          >
            {c.name}
          </Link>
        ))}
      </nav>
      {titles.length ? (
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
          {titles.map((title) => {
            const issue = title.issues[0];
            return (
              <Link
                key={title.id}
                href={`/publications/${title.slug}/editions/${issue.slug}`}
                className="rounded-lg border p-5"
              >
                <div className="mb-4 max-w-36">
                  <PublicationCover
                    title={title.title}
                    image={issue.coverImage || title.coverImage}
                  />
                </div>
                <h2 className="font-serif text-2xl">
                  {title.title} · {issue.editionLabel || issue.issueNumber}
                </h2>
                <p>{issue.editionDate.toLocaleDateString('fr-DZ')} · Gratuit</p>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Aucune édition disponible"
          description={
            selected
              ? 'Aucune édition publiée dans cette catégorie.'
              : count
                ? 'Aucune édition sur cette page.'
                : 'Aucune édition de presse publiée pour le moment.'
          }
        />
      )}
      {count > PAGE_SIZE && (
        <nav aria-label="Pagination du kiosque" className="mt-10 flex gap-4">
          {page > 1 && (
            <Link
              href={`/kiosque?${new URLSearchParams({ ...(selected ? { categorie: selected.slug } : {}), page: String(page - 1) })}`}
            >
              Précédent
            </Link>
          )}
          {page * PAGE_SIZE < count && (
            <Link
              href={`/kiosque?${new URLSearchParams({ ...(selected ? { categorie: selected.slug } : {}), page: String(page + 1) })}`}
            >
              Suivant
            </Link>
          )}
        </nav>
      )}
    </Container>
  );
}
