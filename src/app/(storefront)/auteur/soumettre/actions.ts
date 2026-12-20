'use server';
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
  const title = String(form.get('title') || '').trim();
  const description = String(form.get('description') || '').trim();
  const type = String(form.get('type'));
  const categoryId = String(form.get('categoryId'));
  const accessClass = String(form.get('accessClass'));
  const priceMinor = priceToMinor(String(form.get('price') || ''));
  if (!['BOOK', 'MAGAZINE', 'PRESS'].includes(type) || !['FREE', 'PAID'].includes(accessClass) || (accessClass === 'PAID' && (!priceMinor || priceMinor <= 0))) throw new Error('Type, accès ou prix invalide.');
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
      status: 'IN_REVIEW',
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
