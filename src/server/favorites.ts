'use server';
import { revalidatePath } from 'next/cache';
import { requireAuth } from './authorization';
import { getDb } from './db';
import { z } from 'zod';
export async function toggleFavorite(form: FormData) {
  const user = await requireAuth();
  const slug = z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(120)
    .parse(form.get('slug'));
  const publication = await getDb().publication.findFirst({
    where: { slug, status: 'PUBLISHED' },
    select: { id: true },
  });
  if (!publication) return;
  const key = {
    userId_publicationId: { userId: user.id, publicationId: publication.id },
  };
  const existing = await getDb().favorite.findUnique({ where: key });
  if (existing) await getDb().favorite.delete({ where: key });
  else
    await getDb().favorite.upsert({
      where: key,
      update: {},
      create: { userId: user.id, publicationId: publication.id },
    });
  revalidatePath('/salon');
  revalidatePath(`/publications/${slug}`);
}
