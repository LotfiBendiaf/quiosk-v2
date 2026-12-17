import Link from 'next/link';
import {
  Container,
  SectionHeading,
  EmptyState,
} from '@/components/shared/design';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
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
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Ma bibliothèque</h2>
        <EmptyState
          title="Aucun titre acquis"
          description="Les achats et la bibliothèque seront disponibles dans une prochaine phase."
        />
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
        <EmptyState
          title="Aucun abonnement"
          description="Les abonnements ne sont pas encore disponibles."
        />
      </section>
    </Container>
  );
}
