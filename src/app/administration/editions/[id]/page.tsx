import { notFound } from 'next/navigation';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { EditionForm } from '../edition-form';
import { EditionStatusForm } from '../status-form';
export const instant = false;
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const db = getDb();
  const [issue, parents] = await Promise.all([
    db.publicationIssue.findUnique({ where: { id } }),
    db.publication.findMany({
      where: { type: { in: ['MAGAZINE', 'PRESS'] } },
      select: { id: true, title: true, type: true },
      orderBy: { title: 'asc' },
    }),
  ]);
  if (!issue) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h1 className="font-serif text-4xl">Modifier le numéro</h1>
      <EditionStatusForm
        id={issue.id}
        status={issue.status}
        version={issue.updatedAt.toISOString()}
      />
      <EditionForm issue={issue} parents={parents} />
    </div>
  );
}
