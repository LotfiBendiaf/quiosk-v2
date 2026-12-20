'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Prisma } from '@/generated/prisma/client';
import { requireAdmin } from '@/server/authorization';
import { validateMedia } from '@/server/media-ownership';
import { getDb } from '@/server/db';
import { priceToMinor, isTrustedCover } from '@/server/publication-input';

export type FormResult = {
  ok: boolean;
  message: string;
  id?: string;
  errors?: Record<string, string[]>;
  values?: Record<string, string | string[]>;
};
const text = z.string().trim();
const schema = z
  .object({
    id: z.string().max(128).optional(),
    version: z.string().datetime().optional(),
    title: text.min(1, 'Titre requis.').max(200),
    subtitle: text.max(200),
    slug: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug invalide.').max(120),
    description: text,
    type: z.enum(['BOOK', 'MAGAZINE', 'PRESS']),
    language: text.min(2).max(10),
    attribution: text.max(200),
    coverImage: text.refine(
      isTrustedCover,
      'Référence de couverture non approuvée.',
    ),
    accessClass: z.enum(['FREE', 'PAID']),
    priceDzd: z
      .string()
      .refine((value) => priceToMinor(value) !== null, 'Prix DZD invalide.'),
    currency: z.literal('DZD'),
    publisherId: z.string(),
    coverAssetId: z.string().optional(),
    documentAssetId: z.string().optional(),
    previewAssetId: z.string().optional(),
    authorIds: z.array(z.string().min(1).max(128)),
    categoryIds: z.array(z.string().min(1).max(128)),
  })
  .superRefine((value, ctx) => {
    if (value.accessClass === 'PAID' && priceToMinor(value.priceDzd)! <= 0)
      ctx.addIssue({
        code: 'custom',
        path: ['priceDzd'],
        message: 'Un prix positif est requis.',
      });
    if (value.accessClass === 'FREE' && priceToMinor(value.priceDzd)! !== 0)
      ctx.addIssue({
        code: 'custom',
        path: ['priceDzd'],
        message: 'Une publication gratuite ne peut avoir de prix.',
      });
  });
function invalidate(slug: string, oldSlug?: string) {
  for (const path of [
    '/',
    '/kiosque',
    '/comptoir',
    '/recherche',
    '/administration',
    '/administration/publications',
    `/publications/${slug}`,
    ...(oldSlug ? [`/publications/${oldSlug}`] : []),
  ])
    revalidatePath(path);
}
async function savePublicationInner(
  _previous: FormResult,
  form: FormData,
): Promise<FormResult> {
  const actor = await requireAdmin();
  const parsed = schema.safeParse({
    ...Object.fromEntries(form),
    authorIds: form.getAll('authorIds'),
    categoryIds: form.getAll('categoryIds'),
  });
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
  const authors = [...new Set(v.authorIds)];
  const categories = [...new Set(v.categoryIds)];
  const db = getDb();
  try {
    await validateMedia(actor.id, {
      coverAssetId: v.coverAssetId,
      documentAssetId: v.documentAssetId,
      previewAssetId: v.previewAssetId,
    });
    const result = await db.$transaction(
      async (tx) => {
        const [authorCount, categoryCount, publisher] = await Promise.all([
          tx.authorProfile.count({ where: { id: { in: authors } } }),
          tx.category.count({ where: { id: { in: categories } } }),
          v.publisherId
            ? tx.publisher.findUnique({
                where: { id: v.publisherId },
                select: { id: true },
              })
            : null,
        ]);
        if (
          authorCount !== authors.length ||
          categoryCount !== categories.length ||
          (v.publisherId && !publisher)
        )
          return {
            ok: false,
            message: 'Auteur, catégorie ou maison d’édition introuvable.',
          };
        const old = v.id
          ? await tx.publication.findUnique({
              where: { id: v.id },
              include: { authors: { include: { author: true } } },
            })
          : null;
        if (v.id && !old)
          return { ok: false, message: 'Publication introuvable.' };
        if (old && (!v.version || old.updatedAt.toISOString() !== v.version))
          return {
            ok: false,
            message: 'Modification concurrente : rechargez la page.',
          };
        if (
          await tx.publication.findFirst({
            where: { slug: v.slug, ...(v.id ? { id: { not: v.id } } : {}) },
            select: { id: true },
          })
        )
          return {
            ok: false,
            message: 'Ce slug est déjà utilisé.',
            errors: { slug: ['Ce slug est déjà utilisé.'] },
          };
        if (
          old &&
          v.type !== old.type &&
          (await tx.publicationIssue.count({
            where: { publicationId: old.id },
          })) > 0 &&
          (v.type === 'BOOK' ||
            (v.type === 'PRESS' &&
              (await tx.publicationIssue.count({
                where: { publicationId: old.id, accessClass: 'PAID' },
              })) > 0))
        )
          return {
            ok: false,
            message: 'Type incompatible avec les numéros existants.',
          };
        if (old?.status === 'PUBLISHED') {
          const approved = await tx.authorProfile.count({
            where: {
              id: { in: authors },
              approvalStatus: 'APPROVED',
              user: { accountStatus: 'ACTIVE' },
            },
          });
          if (
            (!v.coverImage &&
              (await tx.publicationIssue.count({
                where: {
                  publicationId: old.id,
                  status: 'PUBLISHED',
                  coverImage: null,
                },
              })) > 0) ||
            !v.description ||
            !v.coverImage ||
            !categories.length ||
            (!authors.length && !v.attribution) ||
            approved !== authors.length
          )
            return {
              ok: false,
              message:
                'Un titre publié doit conserver ses métadonnées et ses auteurs approuvés. Revenez au brouillon via le flux éditorial.',
            };
        }
        const data = {
          title: v.title,
          subtitle: v.subtitle || null,
          slug: v.slug,
          description: v.description,
          type: v.type,
          language: v.language,
          attribution: v.attribution || null,
          coverImage: v.coverImage,
          ...(v.coverAssetId ? { coverAssetId: v.coverAssetId } : {}),
          ...(v.documentAssetId ? { documentAssetId: v.documentAssetId } : {}),
          ...(v.previewAssetId ? { previewAssetId: v.previewAssetId } : {}),
          accessClass: v.type === 'BOOK' ? v.accessClass : 'FREE',
          priceMinor:
            v.type === 'BOOK' && v.accessClass === 'PAID'
              ? priceToMinor(v.priceDzd)
              : null,
          currency:
            v.type === 'BOOK' && v.accessClass === 'PAID' ? v.currency : null,
          publisherId: v.publisherId || null,
        };
        let id: string;
        if (old) {
          const changed = await tx.publication.updateMany({
            where: { id: old.id, updatedAt: old.updatedAt },
            data,
          });
          if (changed.count !== 1)
            return {
              ok: false,
              message: 'Modification concurrente : rechargez la page.',
            };
          id = old.id;
          await tx.publicationAuthor.deleteMany({
            where: { publicationId: id },
          });
          await tx.publicationCategory.deleteMany({
            where: { publicationId: id },
          });
        } else {
          const created = await tx.publication.create({
            data: { ...data, status: 'DRAFT' },
          });
          id = created.id;
        }
        if (authors.length)
          await tx.publicationAuthor.createMany({
            data: authors.map((authorId) => ({ publicationId: id, authorId })),
          });
        if (categories.length)
          await tx.publicationCategory.createMany({
            data: categories.map((categoryId) => ({
              publicationId: id,
              categoryId,
            })),
          });
        await tx.auditLog.create({
          data: {
            actorId: actor.id,
            action: old ? 'PUBLICATION_UPDATED' : 'PUBLICATION_CREATED',
            entityType: 'Publication',
            entityId: id,
            metadata: { slug: v.slug, previousSlug: old?.slug ?? null },
          },
        });
        return {
          ok: true,
          message: old ? 'Publication enregistrée.' : 'Brouillon créé.',
          id,
          oldSlug: old?.slug,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    if (result.ok) invalidate(v.slug, result.oldSlug);
    return result;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    )
      return {
        ok: false,
        message: 'Ce slug est déjà utilisé.',
        errors: { slug: ['Ce slug est déjà utilisé.'] },
      };
    return { ok: false, message: 'Enregistrement impossible. Réessayez.' };
  }
}

export async function savePublication(
  previous: FormResult,
  form: FormData,
): Promise<FormResult> {
  const result = await savePublicationInner(previous, form);
  if (result.ok) return result;
  return {
    ...result,
    values: Object.fromEntries(
      [...new Set(form.keys())].map((key) => [
        key,
        key === 'authorIds' || key === 'categoryIds'
          ? form.getAll(key).map(String)
          : String(form.get(key) ?? ''),
      ]),
    ),
  };
}
