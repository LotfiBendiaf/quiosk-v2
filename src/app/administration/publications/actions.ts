'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { canTransition } from '@/server/editorial-policy';

export type StatusResult = { ok: boolean; message: string };
const schema = z.object({
  id: z.string().min(1).max(128),
  status: z.enum(['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED']),
});
export async function updatePublicationStatus(
  _previous: StatusResult,
  formData: FormData,
): Promise<StatusResult> {
  const actor = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return { ok: false, message: 'Statut ou identifiant invalide.' };
  const { id, status } = parsed.data;
  try {
    const result = await getDb().$transaction(async (tx) => {
      const publication = await tx.publication.findUnique({
        where: { id },
        include: {
          authors: {
            include: {
              author: {
                include: { user: { select: { accountStatus: true } } },
              },
            },
          },
          categories: true,
        },
      });
      if (!publication)
        return { ok: false, message: 'Publication introuvable.' };
      if (!canTransition(publication.status, status))
        return { ok: false, message: 'Transition éditoriale non autorisée.' };
      if (status === 'PUBLISHED') {
        const complete =
          publication.title.trim() &&
          publication.description.trim() &&
          publication.coverImage.trim() &&
          publication.slug.trim() &&
          publication.language.trim() &&
          publication.categories.length > 0 &&
          (publication.authors.length > 0 || publication.attribution?.trim()) &&
          publication.authors.every(
            ({ author }) =>
              author.approvalStatus === 'APPROVED' &&
              author.user.accountStatus === 'ACTIVE',
          ) &&
          (publication.type !== 'BOOK' || publication.accessClass === 'FREE'
            ? publication.priceMinor === null || publication.priceMinor === 0
            : publication.priceMinor !== null &&
              publication.priceMinor > 0 &&
              publication.currency === 'DZD');
        if (!complete)
          return {
            ok: false,
            message:
              'Métadonnées, auteurs ou informations commerciales incomplets.',
          };
      }
      const updated = await tx.publication.updateMany({
        where: {
          id,
          status: publication.status,
          updatedAt: publication.updatedAt,
        },
        data: {
          status,
          ...(status === 'PUBLISHED' && !publication.publishedAt
            ? { publishedAt: new Date() }
            : {}),
        },
      });
      if (updated.count !== 1)
        return {
          ok: false,
          message: 'Modification concurrente : rechargez la page.',
        };
      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action: 'STATUS_CHANGED',
          entityType: 'Publication',
          entityId: id,
          metadata: { from: publication.status, to: status },
        },
      });
      return { ok: true, message: 'Statut mis à jour.' };
    });
    if (result.ok) {
      for (const path of [
        '/',
        '/kiosque',
        '/comptoir',
        '/publications',
        '/administration',
        '/administration/publications',
      ])
        revalidatePath(path);
    }
    return result;
  } catch {
    return { ok: false, message: 'Modification impossible. Réessayez.' };
  }
}
