import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { readingAccess } from '@/server/reading-access';
import { Reader } from '@/components/reading/reader';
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
  if ('error' in access) {
    const messages = { publication: 'Publication non disponible.', document: 'Document indisponible.', login: 'Connexion requise.', purchase: 'Achat ou abonnement requis.' };
    return <p className="p-10">{messages[access.error ?? 'document']}</p>;
  }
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
      title={(await getDb().publication.findUnique({ where: { id }, select: { title: true } }))?.title || 'Lecture'}
      initialBookmarks={progress?.bookmarkPages || []}
    />
  );
}
