import Link from 'next/link';
import {
  Container,
  SectionHeading,
  EmptyState,
} from '@/components/shared/design';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { GuestSalon } from '@/components/reading/guest-salon';
export const metadata = { title: 'Mon Salon' };
export default async function Page() {
  const user = await getCurrentUser();
  if (!user)
    return (
      <Container className="py-20">
        <SectionHeading
          eyebrow="Votre espace de lecture"
          title="Mon Salon"
          description="Un lieu à vous, pour retrouver vos découvertes."
        />
        <div className="mt-8">
          <GuestSalon />
        </div>
        <p className="mt-8">
          <Link href="/connexion" className="text-champagne underline">
            Se connecter
          </Link>{' '}
          ou{' '}
          <Link href="/inscription" className="text-champagne underline">
            créer un compte
          </Link>
          .
        </p>
      </Container>
    );
  const favorites = await getDb().favorite.findMany({
    where: { userId: user.id, publication: { status: 'PUBLISHED' } },
    include: { publication: true },
    orderBy: { createdAt: 'desc' },
  });
  const [orders, entitlements, progress, subscriptions] = await Promise.all([
    getDb().purchaseOrder.findMany({
      where: { userId: user.id },
      include: { publication: true },
      orderBy: { createdAt: 'desc' },
    }),
    getDb().readingEntitlement.findMany({
      where: { userId: user.id },
      include: { publication: true, issue: true },
    }),
    getDb().readingProgress.findMany({
      where: { userId: user.id },
      include: { publication: true },
      orderBy: { updatedAt: 'desc' },
    }),
    getDb().passSubscription.findMany({
      where: { userId: user.id, expiresAt: { gt: new Date() } },
      orderBy: { expiresAt: 'desc' },
    }),
  ]);
  return (
    <Container className="py-20">
      <SectionHeading
        eyebrow="Votre espace de lecture"
        title={`Bienvenue, ${user.name}`}
        description="Vos découvertes, au même endroit."
      />
      <nav className="my-8">
        <Link href="/compte" className="text-champagne underline">
          Paramètres du compte
        </Link>
      </nav>
      <GuestSalon authenticated />
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Ma bibliothèque</h2>
        {entitlements.length ? (
          <ul>
            {entitlements.map((e) => (
              <li key={e.id}>
                <Link
                  href={`/lire/${e.publicationId}${e.issueId ? `?issue=${e.issueId}` : ''}`}
                  className="underline"
                >
                  {e.issue
                    ? `${e.publication?.title} · ${e.issue.editionLabel || e.issue.issueNumber}`
                    : e.publication?.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Aucun titre acquis"
            description="Vos achats confirmés apparaîtront ici."
          />
        )}
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Mes favoris</h2>
        {favorites.length ? (
          <ul className="mt-4 space-y-3">
            {favorites.map((f) => (
              <li key={f.publicationId}>
                <Link
                  href={`/publications/${f.publication.slug}`}
                  className="text-champagne underline"
                >
                  {f.publication.title}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Aucun favori"
            description="Enregistrez les titres qui vous intéressent."
          />
        )}
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Mes abonnements</h2>
        {subscriptions.length ? (
          <p>
            {subscriptions[0].plan} · actif jusqu’au{' '}
            {subscriptions[0].expiresAt.toLocaleDateString('fr-DZ')}
            {subscriptions[0].plan === 'DECOUVERTE'
              ? ` · ${20 - (await getDb().passReading.count({ where: { subscriptionId: subscriptions[0].id } }))} lectures restantes`
              : ''}
          </p>
        ) : (
          <Link href="/pass" className="underline">
            Découvrir les Pass
          </Link>
        )}
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Reprendre la lecture</h2>
        {progress.map((p) => (
          <p key={p.publicationId}>
            <Link
              href={`/lire/${p.publicationId}${p.issueId ? `?issue=${p.issueId}` : ''}`}
              className="underline"
            >
              {p.publication.title} · page {p.page}
            </Link>
          </p>
        ))}
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Historique et marque-pages</h2>
        {progress.map((p) => (
          <p key={p.publicationId}>
            {p.publication.title} · dernière lecture{' '}
            {p.updatedAt.toLocaleDateString('fr-DZ')} · pages marquées :{' '}
            {p.bookmarkPages.join(', ') || 'aucune'}
          </p>
        ))}
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Commandes</h2>
        {orders.map((o) => (
          <p key={o.id}>
            <Link className="underline" href={`/commande/${o.id}`}>
              {o.publication?.title || o.plan} ·{' '}
              {o.status === 'CONFIRMED' ? 'confirmée' : 'en attente'}
            </Link>
          </p>
        ))}
      </section>
    </Container>
  );
}
