'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Prisma } from '@/generated/prisma/client';
import { requireAdmin } from '@/server/authorization';
import { validateMedia } from '@/server/media-ownership';
import { getDb } from '@/server/db';
import { canTransition } from '@/server/editorial-policy';
import { editionSchema } from '@/server/edition-input';
import { isEditionPublicationReady } from '@/server/edition-policy';
import { priceToMinor } from '@/server/publication-input';
export type EditionResult = {
  ok: boolean;
  message: string;
  id?: string;
  errors?: Record<string, string[]>;
  values?: Record<string, string>;
};
function invalidate(parent: string, slug: string, old?: string) {
  for (const path of [
    '/',
    '/kiosque',
    '/comptoir',
    '/recherche',
    '/administration',
    '/administration/editions',
    `/publications/${parent}`,
    `/publications/${parent}/editions/${slug}`,
    ...(old ? [`/publications/${parent}/editions/${old}`] : []),
  ])
    revalidatePath(path);
}
export async function saveEdition(
  _previous: EditionResult,
  form: FormData,
): Promise<EditionResult> {
  const actor = await requireAdmin();
  const values = Object.fromEntries(
    [...form.entries()].map(([k, v]) => [k, String(v)]),
  );
  const parsed = editionSchema.safeParse(values);
  if (!parsed.success)
    return {
      ok: false,
      message: 'Corrigez les champs indiqués.',
      errors: z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[]
      >,
      values,
    };
  const v = parsed.data;
  try {
    await validateMedia(actor.id, {
      coverAssetId: v.coverAssetId,
      documentAssetId: v.documentAssetId,
      previewAssetId: v.previewAssetId,
    });
    const result = await getDb().$transaction(
      async (tx) => {
        const parent = await tx.publication.findUnique({
          where: { id: v.publicationId },
        });
        if (!parent || parent.type === 'BOOK')
          return {
            ok: false,
            message: 'Choisissez un magazine ou un titre de presse.',
          };
        if (parent.type === 'PRESS' && v.accessClass === 'PAID')
          return {
            ok: false,
            message: 'La presse quotidienne doit rester gratuite.',
          };
        const old = v.id
          ? await tx.publicationIssue.findUnique({
              where: { id: v.id },
              include: { publication: true },
            })
          : null;
        if (v.id && !old) return { ok: false, message: 'Numéro introuvable.' };
        if (old && (!v.version || old.updatedAt.toISOString() !== v.version))
          return {
            ok: false,
            message: 'Modification concurrente : rechargez la page.',
          };
        if (old?.status === 'PUBLISHED' && old.publicationId !== parent.id)
          return {
            ok: false,
            message: 'Un numéro publié ne peut changer de publication parente.',
          };
        if (old?.status === 'PUBLISHED' && parent.status !== 'PUBLISHED')
          return {
            ok: false,
            message:
              'Le parent doit rester publié pour modifier ce numéro publié.',
          };
        const duplicate = await tx.publicationIssue.findFirst({
          where: {
            publicationId: v.publicationId,
            id: old ? { not: old.id } : undefined,
            OR: [{ issueNumber: v.issueNumber }, { slug: v.slug }],
          },
        });
        if (duplicate)
          return {
            ok: false,
            message:
              duplicate.issueNumber === v.issueNumber
                ? 'Ce numéro existe déjà.'
                : 'Ce slug existe déjà.',
          };
        const data = {
          publicationId: v.publicationId,
          issueNumber: v.issueNumber,
          editionLabel: v.editionLabel || null,
          slug: v.slug,
          editionDate: new Date(`${v.editionDate}T12:00:00.000Z`),
          description: v.description || null,
          coverImage: v.coverImage || null,
          ...(v.coverAssetId ? { coverAssetId: v.coverAssetId } : {}),
          ...(v.documentAssetId ? { documentAssetId: v.documentAssetId } : {}),
          ...(v.previewAssetId ? { previewAssetId: v.previewAssetId } : {}),
          accessClass: v.accessClass,
          priceMinor:
            v.accessClass === 'PAID' ? priceToMinor(v.priceDzd) : null,
          currency: v.accessClass === 'PAID' ? 'DZD' : null,
        };
        if (
          old?.status === 'PUBLISHED' &&
          !isEditionPublicationReady(data, parent)
        )
          return {
            ok: false,
            message:
              'Un numéro publié doit conserver ses métadonnées, sa couverture et son prix valide.',
          };
        let id: string;
        if (old) {
          const updated = await tx.publicationIssue.updateMany({
            where: { id: old.id, updatedAt: old.updatedAt },
            data,
          });
          if (updated.count !== 1)
            return {
              ok: false,
              message: 'Modification concurrente : rechargez la page.',
            };
          id = old.id;
        } else {
          const created = await tx.publicationIssue.create({
            data: { ...data, status: 'DRAFT' },
          });
          id = created.id;
        }
        await tx.auditLog.create({
          data: {
            actorId: actor.id,
            action: old ? 'EDITION_UPDATED' : 'EDITION_CREATED',
            entityType: 'PublicationIssue',
            entityId: id,
            metadata: { slug: v.slug, previousSlug: old?.slug ?? null },
          },
        });
        return {
          ok: true,
          message: old ? 'Numéro enregistré.' : 'Brouillon créé.',
          id,
          parentSlug: parent.slug,
          oldSlug: old?.slug,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    if (result.ok && result.parentSlug)
      invalidate(result.parentSlug, v.slug, result.oldSlug);
    return result.ok ? result : { ...result, values };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    )
      return { ok: false, message: 'Numéro ou slug déjà utilisé.', values };
    return { ok: false, message: 'Enregistrement impossible.', values };
  }
}
const statusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED']),
  version: z.string().datetime(),
});
export async function updateEditionStatus(
  _previous: EditionResult,
  form: FormData,
): Promise<EditionResult> {
  const actor = await requireAdmin();
  const parsed = statusSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Données invalides.' };
  const { id, status, version } = parsed.data;
  try {
    const result = await getDb().$transaction(
      async (tx) => {
        const old = await tx.publicationIssue.findUnique({
          where: { id },
          include: { publication: true },
        });
        if (!old) return { ok: false, message: 'Numéro introuvable.' };
        if (old.updatedAt.toISOString() !== version)
          return {
            ok: false,
            message: 'Modification concurrente : rechargez la page.',
          };
        if (!canTransition(old.status, status))
          return { ok: false, message: 'Transition éditoriale interdite.' };
        if (
          status === 'PUBLISHED' &&
          !isEditionPublicationReady(old, old.publication)
        )
          return {
            ok: false,
            message: 'Numéro ou publication parente incomplet ou non publié.',
          };
        const updated = await tx.publicationIssue.updateMany({
          where: { id, updatedAt: old.updatedAt },
          data: {
            status,
            ...(status === 'PUBLISHED' && !old.publishedAt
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
            entityType: 'PublicationIssue',
            entityId: id,
            metadata: { from: old.status, to: status },
          },
        });
        return {
          ok: true,
          message: 'Statut mis à jour.',
          parentSlug: old.publication.slug,
          slug: old.slug,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    if (result.ok && result.parentSlug && result.slug)
      invalidate(result.parentSlug, result.slug);
    return result;
  } catch {
    return { ok: false, message: 'Transition impossible.' };
  }
}
