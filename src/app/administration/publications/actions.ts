'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
const schema = z.object({
  id: z.string().cuid(),
  status: z.enum(['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED']),
});
export async function updatePublicationStatus(formData: FormData) {
  await requireAdmin();
  const result = schema.safeParse({
    id: formData.get('id'),
    status: formData.get('status'),
  });
  if (!result.success) return;
  const { id, status } = result.data;
  const publication = await getDb().publication.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      description: true,
      coverImage: true,
      authors: { select: { author: { select: { approvalStatus: true } } } },
    },
  });
  if (!publication) return;
  if (
    status === 'PUBLISHED' &&
    (!publication.title.trim() ||
      !publication.description.trim() ||
      !publication.coverImage.trim() ||
      publication.authors.some(
        ({ author }) => author.approvalStatus !== 'APPROVED',
      ))
  )
    return;
  await getDb().publication.update({
    where: { id },
    data: { status, publishedAt: status === 'PUBLISHED' ? new Date() : null },
  });
  revalidatePath('/administration/publications');
  revalidatePath('/kiosque');
}
