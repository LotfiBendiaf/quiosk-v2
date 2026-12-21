'use server';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { readingAccess } from '@/server/reading-access';
export async function saveProgress(
  id: string,
  issueId: string,
  page: number,
  bookmark: boolean,
  maxPages: number,
) {
  const user = await getCurrentUser();
  if (!user) return;
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(maxPages) ||
    maxPages < 1 ||
    page > maxPages ||
    maxPages > 100000
  )
    return;
  if ('error' in (await readingAccess(id, issueId, user.id))) return;
  const db = getDb();
  const where = {
    userId_publicationId_issueId: {
      userId: user.id,
      publicationId: id,
      issueId,
    },
  };
  const old = await db.readingProgress.findUnique({ where });
  await db.readingProgress.upsert({
    where,
    create: {
      userId: user.id,
      publicationId: id,
      issueId,
      page,
      bookmarkPages: bookmark ? [page] : [],
    },
    update: {
      page,
      bookmarkPages: bookmark
        ? [...new Set([...(old?.bookmarkPages || []), page])]
        : old?.bookmarkPages || [],
    },
  });
}
