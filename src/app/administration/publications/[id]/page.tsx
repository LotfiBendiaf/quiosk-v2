import { notFound } from 'next/navigation';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { PublicationForm } from '../publication-form';
export const instant = false;
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const db = getDb();
  const [publication, authors, categories, publishers] = await Promise.all([
    db.publication.findUnique({
      where: { id },
      include: {
        authors: { select: { authorId: true } },
        categories: { select: { categoryId: true } },
      },
    }),
    db.authorProfile.findMany({
      where: { approvalStatus: 'APPROVED', user: { accountStatus: 'ACTIVE' } },
      select: { id: true, displayName: true },
      orderBy: { displayName: 'asc' },
    }),
    db.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
    db.publisher.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);
  if (!publication) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="font-serif text-4xl">Modifier la publication</h1>
      <PublicationForm
        publication={publication}
        authors={authors}
        categories={categories}
        publishers={publishers}
      />
    </div>
  );
}
