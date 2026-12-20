import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { readingAccess } from '@/server/reading-access';
import { Reader } from './reader';
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ preview?: string; issue?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const preview = query.preview === '1';
  const issueId = query.issue || '';
  const user = await getCurrentUser();
  const access = await readingAccess(id, issueId, user?.id, preview);
  if (!access)
    return <p className="p-10">Lecture indisponible ou accès non autorisé.</p>;
  const progress =
    user && !preview
      ? await getDb().readingProgress.findUnique({
          where: {
            userId_publicationId_issueId: {
              userId: user.id,
              publicationId: id,
              issueId,
            },
          },
        })
      : null;
  return (
    <Reader
      id={id}
      issueId={issueId}
      preview={preview}
      initial={progress?.page || 1}
      authenticated={!!user}
    />
  );
}
