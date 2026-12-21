import { createOrder } from '@/app/(storefront)/commande/actions';
import { Button } from '@/components/ui/button';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  PublicationCover,
} from '@/components/shared/design';
import { PublicationCard } from '@/components/catalog/cards';
import { formatCurrency } from '@/data/catalog';
import { findPublishedPublication, listPublications } from '@/server/catalog';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { publicEditionWhere } from '@/server/edition-policy';
import { toggleFavorite } from '@/server/favorites';
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const p = await findPublishedPublication((await params).slug);
  return {
    title: p?.title ?? 'Publication introuvable',
    description: p?.description,
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const p = await findPublishedPublication((await params).slug);
  if (!p) notFound();
  const bookAssets = p.type === 'livre' ? await getDb().publication.findUnique({ where: { id: p.id }, select: { documentAsset: true, previewAsset: true } }) : null;
  const issues =
    p.type === 'livre'
      ? []
      : await getDb().publicationIssue.findMany({
          where: {
            publicationId: p.id,
            ...publicEditionWhere(),
            publication: { status: 'PUBLISHED' },
          },
          orderBy: { editionDate: 'desc' },
          take: 12,
        });
  const related = (await listPublications({ type: p.type })).items
    .filter((other) => other.id !== p.id)
    .slice(0, 3);
  const user = await getCurrentUser();
  const favorite = user
    ? await getDb().favorite.findUnique({
        where: {
          userId_publicationId: { userId: user.id, publicationId: p.id },
        },
      })
    : null;
  return (
    <Container className="py-16 sm:py-24">
      <nav aria-label="Fil d’Ariane" className="mb-10 text-sm text-rose">
        <Link href="/">Accueil</Link> /{' '}
        <Link href={p.type === 'presse' ? '/kiosque' : '/comptoir'}>
          {p.type === 'presse' ? 'Kiosque' : 'Comptoir'}
        </Link>{' '}
        / {p.title}
      </nav>
      <div className="grid gap-12 md:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-20">
        <PublicationCover title={p.title} image={p.image} />
        <div>
          <Eyebrow>
            {p.type} · {p.category.name}
          </Eyebrow>
          <EditorialHeading className="mt-5">{p.title}</EditorialHeading>
          <p className="mt-6 text-lg text-rose">
            {p.author?.name ?? p.publisher?.name ?? 'Quiosk'}
          </p>
          <p className="mt-8 max-w-xl leading-relaxed">{p.description}</p>
          <dl className="mt-8 grid grid-cols-2 gap-5 border-y border-wine py-6 text-sm">
            <div>
              <dt className="text-rose">Langue</dt>
              <dd>Français</dd>
            </div>
            <div>
              <dt className="text-rose">Format</dt>
              <dd>{p.format ?? 'À confirmer'}</dd>
            </div>
            <div>
              <dt className="text-rose">Éditeur</dt>
              <dd>{p.publisher?.name ?? 'À confirmer'}</dd>
            </div>
            <div>
              <dt className="text-rose">Prix</dt>
              <dd>
                {p.type !== 'livre'
                  ? 'Prix défini pour chaque numéro'
                  : p.priceMinor
                    ? formatCurrency(p.priceMinor)
                    : 'Consulter les éditions'}
              </dd>
            </div>
          </dl>
          <div className="mt-8">
            {user ? (
              <form action={toggleFavorite} className="mt-5">
                <input type="hidden" name="slug" value={p.slug} />
                <Button
                  variant="outline"
                  className="border-champagne text-champagne"
                >
                  {favorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                </Button>
              </form>
            ) : (
              <p className="mt-5 text-sm">
                <Link href="/connexion" className="text-champagne underline">
                  Connectez-vous
                </Link>{' '}
                pour enregistrer ce titre.
              </p>
            )}
            <div className="mt-5 flex gap-4">
              {p.type === 'livre' && (
                <>
                  {bookAssets?.previewAsset && <Link className="underline" href={`/lire/${p.id}?preview=1`}>
                    Lire l’extrait
                  </Link>}
                  {bookAssets?.documentAsset?.format === 'pdf' && bookAssets.documentAsset.deliveryType === 'authenticated' && <Link className="underline" href={`/lire/${p.id}`}>
                    Lire
                  </Link>}
                  {!!p.priceMinor && (
                    <form action={createOrder}>
                      <input type="hidden" name="publicationId" value={p.id} />
                      <button className="underline">Commander</button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {p.type !== 'livre' && (
        <section className="mb-12 space-y-5">
          <h2 className="font-serif text-3xl">Numéros publiés</h2>
          {issues.length ? (
            <div className="grid gap-5 sm:grid-cols-3">
              {issues.map((issue, index) => (
                <Link
                  key={issue.id}
                  href={`/publications/${p.slug}/editions/${issue.slug}`}
                  className="rounded-lg border p-4 hover:border-champagne"
                >
                  <div className="mb-3 w-28">
                    <PublicationCover
                      title={p.title}
                      image={issue.coverImage || p.image}
                    />
                  </div>
                  <p className="text-xs text-rose">
                    {index === 0 ? 'Dernier numéro' : 'Numéro précédent'} ·{' '}
                    {issue.editionDate.toLocaleDateString('fr-DZ')}
                  </p>
                  <h3 className="font-serif text-xl">
                    {issue.editionLabel || `Numéro ${issue.issueNumber}`}
                  </h3>
                  <p className="text-sm">
                    {issue.accessClass === 'FREE'
                      ? 'Gratuit'
                      : `${formatCurrency(issue.priceMinor!)} · indicatif`}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-rose">Aucun numéro publié pour le moment.</p>
          )}
        </section>
      )}
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 font-serif text-4xl">À découvrir aussi</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <PublicationCard key={item.id} publication={item} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
