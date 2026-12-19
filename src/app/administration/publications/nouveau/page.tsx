import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { PublicationForm } from '../publication-form';
export const instant = false;
export default async function Page() {
  await requireAdmin();
  const db = getDb();
  const [authors, categories, publishers] = await Promise.all([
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
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="font-serif text-4xl">Nouvelle publication</h1>
      <PublicationForm
        authors={authors}
        categories={categories}
        publishers={publishers}
      />
    </div>
  );
}
