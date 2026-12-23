'use server';
import { z } from 'zod';
import { validateMedia } from '@/server/media-ownership';
import { redirect } from 'next/navigation';
import { requireAuthor } from '@/server/authorization';
import { getDb } from '@/server/db';
import { priceToMinor } from '@/server/publication-input';
export async function submit(form: FormData) {
  const user = await requireAuthor();
  const db = getDb();
  const profile = await db.authorProfile.findUniqueOrThrow({
    where: { userId: user.id },
  });
  const parsed = z.object({ title: z.string().trim().min(1).max(200), description: z.string().trim().min(1), type: z.enum(['BOOK', 'MAGAZINE', 'PRESS']), categoryId: z.string().min(1), accessClass: z.enum(['FREE', 'PAID']), language: z.string().trim().min(2).max(12), rights: z.literal('on') }).safeParse(Object.fromEntries(form));
  if (!parsed.success) throw new Error(parsed.error.issues.map(issue => issue.message).join(' ; '));
  const title = parsed.data.title;
  const description = parsed.data.description;
  const type = parsed.data.type;
  const categoryId = parsed.data.categoryId;
  const accessClass = parsed.data.accessClass;
  const priceMinor = priceToMinor(String(form.get('price') || ''));
  if ((type === 'PRESS' && accessClass !== 'FREE') || (accessClass === 'PAID' && (!priceMinor || priceMinor <= 0))) throw new Error('Type, accès ou prix invalide.');
  const category = await db.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new Error('Catégorie invalide.');
  const coverAssetId = String(form.get('coverAssetId') || '');
  const documentAssetId = String(form.get('documentAssetId') || '');
  const previewAssetId = String(form.get('previewAssetId') || '');
  if (!title || !description || !coverAssetId || !documentAssetId || !previewAssetId)
    throw new Error('Titre, description, couverture, PDF et aperçu requis.');
  await validateMedia(user.id, {
    coverAssetId,
    documentAssetId,
    previewAssetId,
  });
  const [cover, document] = await Promise.all([
    db.mediaAsset.findUnique({ where: { id: coverAssetId } }),
    db.mediaAsset.findUnique({ where: { id: documentAssetId } }),
  ]);
  if (!cover || !document || document.deliveryType !== 'authenticated')
    throw new Error('Fichiers invalides');
  const slug = `soumission-${crypto.randomUUID()}`;
  await db.publication.create({
    data: {
      slug,
      title,
      description,
      type: type as 'BOOK' | 'MAGAZINE' | 'PRESS',
      status: form.get('intent') === 'draft' ? 'DRAFT' : 'IN_REVIEW',
      language: parsed.data.language,
      accessClass: accessClass as 'FREE' | 'PAID',
      priceMinor: accessClass === 'PAID' ? priceMinor : null,
      currency: accessClass === 'PAID' ? 'DZD' : null,
      categories: { create: { categoryId } },
      coverImage: `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/${cover.publicId}.${cover.format}`,
      coverAssetId,
      documentAssetId,
      previewAssetId: previewAssetId || null,
      authors: { create: { authorId: profile.id } },
    },
  });
  redirect('/auteur');
}
