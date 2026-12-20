import Link from 'next/link';
import { requireAuthor } from '@/server/authorization';
import { getDb } from '@/server/db';
export default async function Page() {
  const user = await requireAuthor();
  const db = getDb();
  const profile = await db.authorProfile.findUnique({
    where: { userId: user.id },
  });
  const publications = await db.publication.findMany({
    where: { authors: { some: { authorId: profile!.id } } },
    include: { orders: { where: { status: 'CONFIRMED' } } },
  });
  return (
    <main className="mx-auto max-w-4xl p-10">
      <h1 className="font-serif text-4xl">Espace auteur</h1>
      <p>Bienvenue, {profile?.displayName}</p>
      <h2 className="mt-8 font-serif text-2xl">Mes publications</h2>
      <ul>
        {publications.map((p) => (
          <li key={p.id}>
            {p.title} · {p.status} · {p.orders.length} ventes confirmées
          </li>
        ))}
      </ul>
      <p className="mt-8">
        Soumettez votre manuscrit à l’équipe éditoriale pour examen.
      </p>
      <Link className="underline" href="/auteur/soumettre">
        Soumettre une publication
      </Link>
    </main>
  );
}
