import { fr } from '@/lib/i18n/fr';
import { PublicationCover } from '@/components/shared/design';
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
        Aperçu privé · {fr.publicationStatus[issue.status]}
      </p>
      <h1 className="font-serif text-4xl">
        {issue.publication.title} — {issue.editionLabel || issue.issueNumber}
      </h1>
      <div className="max-w-64">
        <PublicationCover
          title={issue.publication.title}
          image={issue.coverImage || issue.publication.coverImage}
        />
      </div>
      <p>{issue.description}</p>
    </article>
  );
}
