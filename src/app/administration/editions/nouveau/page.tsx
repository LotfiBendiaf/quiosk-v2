import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { EditionForm } from '../edition-form';
export const instant = false;
export default async function Page() {
  await requireAdmin();
  const parents = await getDb().publication.findMany({
    where: { type: { in: ['MAGAZINE', 'PRESS'] } },
    select: { id: true, title: true, type: true },
    orderBy: { title: 'asc' },
  });
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="font-serif text-4xl">Nouveau numéro</h1>
      <EditionForm parents={parents} />
    </div>
  );
}
