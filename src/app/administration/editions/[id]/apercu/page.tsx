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
  const issue = await getDb().publicationIssue.findUnique({
    where: { id: (await params).id },
    include: { publication: true },
  });
  if (!issue) notFound();
  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <p className="text-sm text-muted-foreground">
        Aperçu privé · {issue.status}
      </p>
      <h1 className="font-serif text-4xl">
        {issue.publication.title} — {issue.editionLabel || issue.issueNumber}
      </h1>
      <img
        src={issue.coverImage || issue.publication.coverImage}
        alt="Couverture du numéro"
        className="max-h-96 object-contain"
      />
      <p>{issue.description}</p>
    </article>
  );
}
