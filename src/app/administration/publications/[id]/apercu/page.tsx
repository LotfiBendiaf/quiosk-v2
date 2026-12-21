import { fr } from '@/lib/i18n/fr';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
export const instant = false;
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const publication = await getDb().publication.findUnique({
    where: { id },
    include: {
      authors: { include: { author: true } },
      categories: { include: { category: true } },
      publisher: true,
    },
  });
  if (!publication) notFound();
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <p className="rounded border border-border p-3 text-sm">
        Aperçu privé réservé à l’administration · {fr.publicationStatus[publication.status]}
      </p>
      <h1 className="font-serif text-4xl">{publication.title}</h1>
      {publication.subtitle && (
        <p className="text-xl">{publication.subtitle}</p>
      )}
      {publication.coverImage && (
        <Image
          unoptimized
          width={112}
          height={160}
          src={publication.coverImage}
          alt={`Couverture de ${publication.title}`}
          className="max-h-96 object-contain"
        />
      )}
      <p className="whitespace-pre-wrap">{publication.description}</p>
      <p>
        Auteurs :{' '}
        {publication.authors.map((x) => x.author.displayName).join(', ') ||
          publication.attribution ||
          'Non renseignés'}
      </p>
      <p>
        Maison d’édition : {publication.publisher?.name ?? 'Non renseignée'}
      </p>
      <p>
        Catégories :{' '}
        {publication.categories.map((x) => x.category.name).join(', ') ||
          'Aucune'}
      </p>
      <Link className="underline" href={`/administration/publications/${id}`}>
        Modifier
      </Link>
    </article>
  );
}
