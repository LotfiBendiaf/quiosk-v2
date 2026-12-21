'use server';
import { z } from 'zod';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { readingAccess } from '@/server/reading-access';
import { publicEditionWhere } from '@/server/edition-policy';
const entry = z
  .object({
    publicationId: z.string().min(1).max(100),
    issueId: z.string().max(100),
    preview: z.boolean(),
    page: z.number().int().min(1).max(100000),
    totalPages: z.number().int().min(1).max(100000),
    lastRead: z.iso.datetime(),
    bookmarks: z.array(z.number().int().min(1).max(100000)).max(100),
    dark: z.boolean(),
    zoom: z.number().min(0.5).max(3),
  })
  .refine(
    (p) =>
      p.page <= p.totalPages && p.bookmarks.every((b) => b <= p.totalPages),
  );
export async function describeGuestProgress(input: unknown) {
  const parsed = z.array(entry).max(100).safeParse(input);
  if (!parsed.success) return [];
  const db = getDb();
  const result = [];
  for (const p of parsed.data) {
    const publication = await db.publication.findUnique({
      where: { id: p.publicationId },
      select: { title: true, status: true },
    });
    if (!publication || publication.status !== 'PUBLISHED') continue;
    if (
      'error' in (await readingAccess(p.publicationId, p.issueId, undefined, p.preview))
    )
      continue;
    result.push({ ...p, title: publication.title });
  }
  return result;
}
export async function synchronizeGuestProgress(input: unknown) {
  const user = await getCurrentUser();
  if (!user)
    return {
      imported: 0,
      synchronized: [] as {
        publicationId: string;
        issueId: string;
        preview: boolean;
      }[],
    };
  const parsed = z.array(entry).max(100).safeParse(input);
  if (!parsed.success)
    return {
      imported: 0,
      synchronized: [] as {
        publicationId: string;
        issueId: string;
        preview: boolean;
      }[],
    };
  const db = getDb();
  const synchronized: {
    publicationId: string;
    issueId: string;
    preview: boolean;
  }[] = [];
  for (const p of parsed.data) {
    if (p.preview) continue;
    const publication = await db.publication.findUnique({
      where: { id: p.publicationId },
      select: { status: true, accessClass: true, documentAssetId: true },
    });
    if (!publication || publication.status !== 'PUBLISHED') continue;
    if (p.issueId) {
      const issue = await db.publicationIssue.findFirst({
        where: {
          id: p.issueId,
          publicationId: p.publicationId,
          ...publicEditionWhere(),
          accessClass: 'FREE',
          documentAssetId: { not: null },
        },
      });
      if (!issue) continue;
    } else if (
      publication.accessClass !== 'FREE' ||
      !publication.documentAssetId
    )
      continue;
    const where = {
      userId_publicationId_issueId: {
        userId: user.id,
        publicationId: p.publicationId,
        issueId: p.issueId,
      },
    };
    const old = await db.readingProgress.findUnique({ where });
    await db.readingProgress.upsert({
      where,
      create: {
        userId: user.id,
        publicationId: p.publicationId,
        issueId: p.issueId,
        page: p.page,
        bookmarkPages: p.bookmarks,
      },
      update: {
        page: Math.max(old?.page || 1, p.page),
        bookmarkPages: [
          ...new Set([...(old?.bookmarkPages || []), ...p.bookmarks]),
        ],
      },
    });
    synchronized.push({
      publicationId: p.publicationId,
      issueId: p.issueId,
      preview: false,
    });
  }
  return { imported: synchronized.length, synchronized };
}
