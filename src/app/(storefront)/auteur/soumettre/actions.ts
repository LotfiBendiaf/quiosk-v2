'use server';
import { validateMedia } from '@/server/media-ownership';
import { redirect } from 'next/navigation';
import { requireAuthor } from '@/server/authorization';
import { getDb } from '@/server/db';
export async function submit(form: FormData) {
  const user = await requireAuthor();
  const db = getDb();
  const profile = await db.authorProfile.findUniqueOrThrow({
    where: { userId: user.id },
  });
  const title = String(form.get('title') || '').trim();
  const description = String(form.get('description') || '').trim();
  const coverAssetId = String(form.get('coverAssetId') || '');
  const documentAssetId = String(form.get('documentAssetId') || '');
  const previewAssetId = String(form.get('previewAssetId') || '');
  if (!title || !description || !coverAssetId || !documentAssetId)
    throw new Error('Titre, description, couverture et PDF requis.');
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
      type: 'BOOK',
      status: 'IN_REVIEW',
      accessClass: 'FREE',
      coverImage: `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/${cover.publicId}.${cover.format}`,
      coverAssetId,
      documentAssetId,
      previewAssetId: previewAssetId || null,
      authors: { create: { authorId: profile.id } },
    },
  });
  redirect('/auteur');
}
