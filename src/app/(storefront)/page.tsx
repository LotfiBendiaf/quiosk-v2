import Link from 'next/link';
import {
  Container,
  Eyebrow,
  PrimaryButton,
  SecondaryButton,
} from '@/components/shared/design';
import { buttonVariants } from '@/components/ui/button';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { publicEditionWhere } from '@/server/edition-policy';
import { formatCurrency } from '@/data/catalog';
import { GuestSalon } from '@/components/reading/guest-salon';
export const metadata = {
  title: 'Accueil',
  description: 'Quiosk, votre maison de lecture : presse, livres et magazines.',
};
export default async function Home() {
  const db = getDb();
  const user = await getCurrentUser();
  const [press, catalog, progress, owned] = await Promise.all([
    db.publicationIssue.findMany({
      where: {
        ...publicEditionWhere(),
        accessClass: 'FREE',
        publication: { type: 'PRESS', status: 'PUBLISHED' },
      },
      include: { publication: true },
      orderBy: [{ editionDate: 'desc' }, { id: 'desc' }],
      take: 3,
    }),
    db.publication.findMany({
      where: {
        status: 'PUBLISHED',
        OR: [
          { type: 'BOOK', accessClass: 'PAID', priceMinor: { gt: 0 }, documentAsset: { is: { format: 'pdf', deliveryType: 'authenticated', resourceType: 'image' } } },
          {
            type: 'MAGAZINE',
            issues: {
              some: {
                ...publicEditionWhere(),
                accessClass: 'PAID',
                priceMinor: { gt: 0 },
              },
            },
          },
        ],
      },
      include: {
        issues: {
          where: { ...publicEditionWhere(), accessClass: 'PAID' },
          orderBy: { editionDate: 'desc' },
          take: 1,
        },
      },
      take: 3,
    }),
    user
      ? db.readingProgress.findMany({
          where: { userId: user.id, publication: { status: 'PUBLISHED' } },
          include: { publication: true },
          orderBy: { updatedAt: 'desc' },
          take: 3,
        })
      : Promise.resolve([]),
    user
      ? db.readingEntitlement.findMany({
          where: { userId: user.id },
          select: { publicationId: true, issueId: true },
        })
      : Promise.resolve([]),
  ]);
  return (
    <Container className="space-y-[22px] py-7 pb-16">
      <section className="rounded-[20px] border border-wine bg-burgundy p-6 sm:p-10 lg:p-12">
        <Eyebrow>Maison du Livre · Quiosk</Eyebrow>
        <h1 className="my-3 font-serif text-[clamp(2.4rem,5vw,3.75rem)] font-semibold leading-[1.02]">
          Lisez le monde chaque matin.
          <br />
          Gardez les livres qui vous marquent.
        </h1>
        <p className="mb-5 max-w-[600px] text-sm leading-relaxed text-rose">
          La presse est offerte. Livres et magazines s’achètent à l’unité. Votre
          salon de lecture vous attend, sur téléphone comme sur tablette.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <PrimaryButton href="/kiosque">Ouvrir le kiosque</PrimaryButton>
          <SecondaryButton href="/comptoir">Entrer au comptoir</SecondaryButton>
        </div>
      </section>
      <div className="grid gap-[18px] lg:grid-cols-3">
        <section className="rounded-[20px] border border-wine bg-burgundy p-6">
          <Eyebrow>Presse · Offert</Eyebrow>
          <h2 className="mt-2 font-serif text-[28px] font-semibold">
            Le Kiosque du Jour
          </h2>
          <p className="mb-3 font-serif text-xl italic text-champagne">
            L’actualité, offerte chaque matin.
          </p>
          {press.length ? (
            press.map((i) => (
              <div
                className="flex items-center gap-2 border-t border-wine py-3"
                key={i.id}
              >
                <div className="min-w-0 flex-1">
                  <b className="block truncate font-serif text-[19px]">
                    {i.publication.title}
                  </b>
                  <span className="text-xs text-rose">
                    {i.editionLabel || i.issueNumber}
                  </span>
                </div>
                <Link
                  className={buttonVariants({
                    variant: 'secondary',
                    size: 'sm',
                  })}
                  href={`/lire/${i.publicationId}?issue=${i.id}`}
                >
                  Lire
                </Link>
              </div>
            ))
          ) : (
            <p className="border-t border-wine py-4 text-sm text-rose">
              Les prochaines éditions paraîtront ici.
            </p>
          )}
        </section>
        <section className="rounded-[20px] border border-wine bg-burgundy p-6">
          <Eyebrow>Livres et magazines · À l’unité</Eyebrow>
          <h2 className="mt-2 font-serif text-[28px] font-semibold">
            Le Comptoir
          </h2>
          <p className="mb-3 font-serif text-xl italic text-champagne">
            Ce qu’on aime, on le garde.
          </p>
          {catalog.length ? (
            catalog.map((p) => {
              const issue = p.type === 'MAGAZINE' ? p.issues[0] : null;
              const price = issue?.priceMinor ?? p.priceMinor;
              const bought = owned.some(
                (o) =>
                  o.publicationId === p.id &&
                  (!issue || o.issueId === issue.id),
              );
              return (
                <div
                  className="flex items-center gap-2 border-t border-wine py-3"
                  key={p.id}
                >
                  <div className="min-w-0 flex-1">
                    <b className="block truncate font-serif text-[19px]">
                      {p.title}
                    </b>
                    <span className="font-serif text-lg text-champagne">
                      {price ? formatCurrency(price) : ''}
                    </span>
                  </div>
                  {bought ? (
                    <span className="rounded-full border border-copper px-2 py-1 text-xs text-champagne">
                      Acheté
                    </span>
                  ) : (
                    <Link
                      className={buttonVariants({
                        variant: 'editorial',
                        size: 'sm',
                      })}
                      href={
                        issue
                          ? `/publications/${p.slug}/editions/${issue.slug}`
                          : `/publications/${p.slug}`
                      }
                    >
                      Acheter
                    </Link>
                  )}
                </div>
              );
            })
          ) : (
            <p className="border-t border-wine py-4 text-sm text-rose">
              La sélection du Comptoir arrive bientôt.
            </p>
          )}
        </section>
        <section className="rounded-[20px] border border-wine bg-burgundy p-6">
          <Eyebrow>Livres et magazines · Lecture</Eyebrow>
          <h2 className="mt-2 font-serif text-[28px] font-semibold">
            Mon Salon
          </h2>
          <p className="mb-3 font-serif text-xl italic text-champagne">
            Reprenez là où vous vous êtes arrêté.
          </p>
          {!user ? (
            <div className="border-t border-wine py-4">
              <GuestSalon compact />
            </div>
          ) : progress.length ? (
            progress.map((p) => (
              <div
                className="border-t border-wine py-3"
                key={`${p.publicationId}-${p.issueId}`}
              >
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <b className="block truncate font-serif text-[19px]">
                      {p.publication.title}
                    </b>
                    <span className="text-xs text-rose">
                      Page {p.page} · {p.bookmarkPages.length} marque-page
                      {p.bookmarkPages.length > 1 ? 'x' : ''}
                    </span>
                    <div
                      role="progressbar"
                      aria-label={`Progression de ${p.publication.title}`}
                      aria-valuenow={Math.min(p.page, 7)}
                      aria-valuemin={0}
                      aria-valuemax={7}
                      className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-wine"
                    >
                      <div
                        className="h-full rounded-full bg-copper"
                        style={{
                          width: `${Math.min(100, Math.round((p.page / 7) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                  <Link
                    className={buttonVariants({
                      variant: 'secondary',
                      size: 'sm',
                    })}
                    href={`/lire/${p.publicationId}${p.issueId ? `?issue=${p.issueId}` : ''}`}
                  >
                    Reprendre
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="border-t border-wine py-4">
              <p className="mb-4 text-sm text-rose">
                Votre première lecture vous attend.
              </p>
              <SecondaryButton href="/kiosque">
                Découvrir le Kiosque
              </SecondaryButton>
            </div>
          )}
        </section>
      </div>
      <section className="flex flex-wrap items-center gap-5 rounded-[20px] border border-wine bg-burgundy p-6 text-sm">
        <Eyebrow>Votre maison de lecture</Eyebrow>
        <span>1 · Découvrez la presse au Kiosque</span>
        <span>2 · Choisissez au Comptoir</span>
        <span>3 · Reprenez dans votre Salon</span>
      </section>
    </Container>
  );
}
