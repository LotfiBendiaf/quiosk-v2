'use server';
import { z } from 'zod';
import { Prisma } from '@/generated/prisma/client';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { invalidateReferencePages } from '@/server/admin-reference-cache';

export type ReferenceResult = {
  ok: boolean;
  message: string;
  errors?: Record<string, string[]>;
};
const schema = z.object({
  kind: z.enum(['category', 'publisher']),
  operation: z.enum(['save', 'delete']),
  id: z.string().max(128).optional(),
  version: z.string().datetime().optional(),
  name: z.string().trim().min(1, 'Nom requis.').max(160),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug invalide.')
    .max(120),
  description: z.string().trim().max(5000).optional(),
});
export async function mutateReference(
  _previous: ReferenceResult,
  form: FormData,
): Promise<ReferenceResult> {
  const actor = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return {
      ok: false,
      message: 'Corrigez les champs indiqués.',
      errors: z.flattenError(parsed.error).fieldErrors as Record<
        string,
        string[]
      >,
    };
  const v = parsed.data;
  const db = getDb();
  try {
    const result = await db.$transaction(
      async (tx) => {
        const existing = v.id
          ? v.kind === 'category'
            ? await tx.category.findUnique({ where: { id: v.id } })
            : await tx.publisher.findUnique({ where: { id: v.id } })
          : null;
        if (v.id && !existing)
          return { ok: false, message: 'Élément introuvable.' };
        if (
          existing &&
          (!v.version || existing.updatedAt.toISOString() !== v.version)
        )
          return {
            ok: false,
            message: 'Modification concurrente : rechargez la page.',
          };
        if (v.operation === 'delete') {
          if (!existing) return { ok: false, message: 'Élément introuvable.' };
          const references =
            v.kind === 'category'
              ? await tx.publicationCategory.count({
                  where: { categoryId: v.id },
                })
              : await tx.publication.count({ where: { publisherId: v.id } });
          if (references)
            return {
              ok: false,
              message:
                'Suppression impossible : des publications utilisent cet élément.',
            };
          const deleted =
            v.kind === 'category'
              ? await tx.category.deleteMany({
                  where: { id: v.id, updatedAt: existing.updatedAt },
                })
              : await tx.publisher.deleteMany({
                  where: { id: v.id, updatedAt: existing.updatedAt },
                });
          if (!deleted.count)
            return {
              ok: false,
              message: 'Modification concurrente : rechargez la page.',
            };
        } else if (v.kind === 'category') {
          if (existing) {
            const updated = await tx.category.updateMany({
              where: { id: v.id, updatedAt: existing.updatedAt },
              data: { name: v.name, slug: v.slug },
            });
            if (!updated.count)
              return {
                ok: false,
                message: 'Modification concurrente : rechargez la page.',
              };
          } else {
            const created = await tx.category.create({
              data: { name: v.name, slug: v.slug },
            });
            v.id = created.id;
          }
        } else {
          if (existing) {
            const updated = await tx.publisher.updateMany({
              where: { id: v.id, updatedAt: existing.updatedAt },
              data: {
                name: v.name,
                slug: v.slug,
                description: v.description || null,
              },
            });
            if (!updated.count)
              return {
                ok: false,
                message: 'Modification concurrente : rechargez la page.',
              };
          } else {
            const created = await tx.publisher.create({
              data: {
                name: v.name,
                slug: v.slug,
                description: v.description || null,
              },
            });
            v.id = created.id;
          }
        }
        await tx.auditLog.create({
          data: {
            actorId: actor.id,
            entityType: v.kind === 'category' ? 'Category' : 'Publisher',
            entityId: v.id!,
            action: `${v.kind.toUpperCase()}_${v.operation === 'delete' ? 'DELETED' : existing ? 'UPDATED' : 'CREATED'}`,
            metadata: { slug: v.slug, previousSlug: existing?.slug ?? null },
          },
        });
        return {
          ok: true,
          message:
            v.operation === 'delete'
              ? 'Élément supprimé.'
              : 'Élément enregistré.',
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    if (result.ok) invalidateReferencePages();
    return result;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002')
        return {
          ok: false,
          message: 'Ce slug est déjà utilisé.',
          errors: { slug: ['Ce slug est déjà utilisé.'] },
        };
      if (error.code === 'P2003')
        return {
          ok: false,
          message:
            'Suppression impossible : des publications utilisent cet élément.',
        };
    }
    return { ok: false, message: 'Opération impossible. Réessayez.' };
  }
}
