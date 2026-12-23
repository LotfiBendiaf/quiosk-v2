import Link from 'next/link';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  EmptyState,
  PublicationCover,
} from '@/components/shared/design';
import { getDb } from '@/server/db';
import { publicEditionWhere } from '@/server/edition-policy';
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
  const visibleIssue = publicEditionWhere();
  const where = {
    type: 'PRESS' as const,
    status: 'PUBLISHED' as const,
    issues: {
      some: visibleIssue,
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
          where: visibleIssue,
          orderBy: [{ editionDate: 'desc' }, { id: 'desc' }],
          take: 1,
        },
      },
    }),
    db.publication.count({ where: filter }),
  ]);
  return (
    <Container className="py-16 sm:py-24">
      <Eyebrow>Presse gratuite · Lecture numérique</Eyebrow>
      <EditorialHeading className="mt-6">
        Le Kiosque du Jour
      </EditorialHeading>
      <p className="mt-6 max-w-2xl text-rose">
        L’actualité, offerte chaque matin.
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
            className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[.08em] ${(selected?.slug ?? '') === c.slug ? 'border-transparent bg-[image:var(--primary-gradient)] text-button-ink' : 'border-button-border text-ivory hover:border-champagne'}`}
          >
            {c.name}
          </Link>
        ))}
      </nav>
      {titles.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-[18px]">
          {titles.map((title) => {
            const issue = title.issues[0];
            return (
              <Link
                key={title.id}
                href={`/lire/${title.id}?issue=${issue.id}`}
                className="flex min-w-0 flex-col rounded-[20px] border border-wine bg-burgundy p-6"
              >
                <div className="mx-auto mb-4 w-full max-w-36">
                  <PublicationCover
                    title={title.title}
                    image={issue.coverImage || title.coverImage}
                  />
                </div>
                <h2 className="min-w-0 font-serif text-[22px] leading-tight wrap-break-word">
                  {title.title} · {issue.editionLabel || issue.issueNumber}
                </h2>
                <p className="mt-2 text-sm text-rose">{issue.editionDate.toLocaleDateString('fr-DZ')} · Gratuit</p>
                <span className="mt-auto pt-4 text-xs font-semibold uppercase tracking-[.08em] text-champagne">Lire gratuitement</span>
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
