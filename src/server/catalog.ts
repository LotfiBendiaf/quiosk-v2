import 'server-only';
import { connection } from 'next/server';
import { z } from 'zod';
import { getDb } from './db';
import { publicEditionWhere } from './edition-policy';
import type { Publication } from '@/data/catalog';
import type { Prisma } from '@/generated/prisma/client';
const slugSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(120);
export const searchSchema = z.object({
  q: z.string().trim().max(100).optional(),
  type: z.enum(['livre', 'magazine', 'presse']).optional(),
  categorie: z.string().trim().max(80).optional(),
  tri: z.enum(['titre', 'prix']).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});
const include = {
  categories: { include: { category: true } },
  publisher: true,
  authors: { include: { author: true } },
  issues: { where: publicEditionWhere(), orderBy: [{ editionDate: 'desc' as const }, { id: 'desc' as const }], take: 1 },
} satisfies Prisma.PublicationInclude;
function map(
  p: Prisma.PublicationGetPayload<{ include: typeof include }>,
): Publication {
  const category = p.categories[0]?.category;
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    type:
      p.type === 'BOOK'
        ? 'livre'
        : p.type === 'MAGAZINE'
          ? 'magazine'
          : 'presse',
    category: category
      ? { id: category.slug, name: category.name }
      : { id: 'autre', name: 'Autre' },
    description: p.description,
    image: p.coverImage,
    author: p.authors[0]
      ? { id: p.authors[0].authorId, name: p.authors[0].author.displayName }
      : p.attribution
        ? { id: p.id, name: p.attribution }
        : undefined,
    publisher: p.publisher
      ? { id: p.publisher.id, name: p.publisher.name }
      : undefined,
    priceMinor: p.type === 'BOOK' ? (p.priceMinor ?? undefined) : p.type === 'MAGAZINE' && p.issues[0]?.accessClass === 'PAID' ? (p.issues[0].priceMinor ?? undefined) : undefined,
    currency: p.type === 'BOOK' && p.currency === 'DZD' || p.type === 'MAGAZINE' && p.issues[0]?.currency === 'DZD' ? 'DZD' : undefined,
    language: 'fr',
    publishedAt: p.publishedAt?.toISOString(),
  };
}
export async function listPublications(
  raw: unknown = {},
  type?: 'presse' | 'comptoir',
) {
  await connection();
  const normalized = Object.fromEntries(Object.entries((raw ?? {}) as Record<string, unknown>).map(([key, value]) => [key, value === '' ? undefined : value]));
  const s = searchSchema.safeParse(normalized);
  if (!s.success) return { items: [] as Publication[], count: 0, page: 1 };
  const { q, categorie, tri, page } = s.data;
  const where: Prisma.PublicationWhereInput = {
    status: 'PUBLISHED',
    type:
      type === 'presse'
        ? 'PRESS'
        : type === 'comptoir'
          ? s.data.type === 'livre' ? 'BOOK' : s.data.type === 'magazine' ? 'MAGAZINE' : { in: ['BOOK', 'MAGAZINE'] }
          : s.data.type
            ? (
                {
                  livre: 'BOOK',
                  magazine: 'MAGAZINE',
                  presse: 'PRESS',
                } as const
              )[s.data.type]
            : undefined,
    categories:
      categorie && categorie !== 'Tous'
        ? { some: { category: { slug: categorie } } }
        : undefined,
    OR: q
      ? [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { attribution: { contains: q, mode: 'insensitive' } },
          { authors: { some: { author: { displayName: { contains: q, mode: 'insensitive' } } } } },
          { publisher: { is: { name: { contains: q, mode: 'insensitive' } } } },
        ]
      : undefined,
  };
  where.AND = [{ OR: [{ type: 'BOOK', documentAsset: { is: { format: 'pdf', deliveryType: 'authenticated', resourceType: 'image' } } }, { type: { in: ['PRESS', 'MAGAZINE'] }, issues: { some: publicEditionWhere() } }] }];
  if (tri === 'prix') {
    // Recurring titles without a publicly eligible edition are excluded.
    const pricedWhere: Prisma.PublicationWhereInput = {
      ...where,
      OR: [
        { type: 'BOOK' },
        { type: 'MAGAZINE', issues: { some: publicEditionWhere() } },
      ],
      AND: [...(Array.isArray(where.AND) ? where.AND : [where.AND!]), ...(where.OR ? [{ OR: where.OR }] : [])],
    };
    const rows = await getDb().publication.findMany({
      where: pricedWhere,
      include,
    });
    rows.sort(
      (a, b) =>
        ((a.type === 'BOOK' ? a.priceMinor : a.issues[0]?.priceMinor) ?? 0) -
          ((b.type === 'BOOK' ? b.priceMinor : b.issues[0]?.priceMinor) ?? 0) ||
        a.title.localeCompare(b.title) ||
        a.id.localeCompare(b.id),
    );
    return {
      items: rows.slice((page - 1) * 24, page * 24).map(map),
      count: rows.length,
      page,
    };
  }
  const [rows, count] = await Promise.all([
    getDb().publication.findMany({
      where,
      include,
      orderBy: tri === 'titre' ? { title: 'asc' } : { createdAt: 'asc' },
      take: 24,
      skip: (page - 1) * 24,
    }),
    getDb().publication.count({ where }),
  ]);
  return { items: rows.map(map), count, page };
}
export async function findPublishedPublication(slug: string) {
  await connection();
  if (!slugSchema.safeParse(slug).success) return null;
  const row = await getDb().publication.findFirst({
    where: { slug, status: 'PUBLISHED' },
    include,
  });
  return row ? map(row) : null;
}
