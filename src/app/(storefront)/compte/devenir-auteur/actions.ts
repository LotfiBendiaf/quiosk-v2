'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAuth } from '@/server/authorization';
import {
  managementTransaction,
  ManagementError,
} from '@/server/account-management';

export type ApplicationResult = {
  ok: boolean;
  message: string;
  values?: { displayName: string; biography: string; image: string };
};
const schema = z.object({
  displayName: z.string().trim().min(2).max(100),
  biography: z.string().trim().min(30).max(5000),
  image: z.union([z.literal(''), z.url().startsWith('https://')]),
});
export async function applyAsAuthor(
  _state: ApplicationResult,
  form: FormData,
): Promise<ApplicationResult> {
  const user = await requireAuth();
  const values = {
    displayName: String(form.get('displayName') ?? ''),
    biography: String(form.get('biography') ?? ''),
    image: String(form.get('image') ?? ''),
  };
  const parsed = schema.safeParse(values);
  if (!parsed.success)
    return {
      ok: false,
      message:
        'Vérifiez le nom, la biographie (30 caractères minimum) et l’image HTTPS.',
      values,
    };
  try {
    await managementTransaction(async (tx) => {
      const current = await tx.user.findUnique({
        where: { id: user.id },
        select: {
          role: true,
          emailVerified: true,
          accountStatus: true,
          authorProfile: {
            select: {
              id: true,
              approvalStatus: true,
              publications: { select: { publicationId: true }, take: 1 },
            },
          },
        },
      });
      if (
        !current ||
        current.role !== 'READER' ||
        !current.emailVerified ||
        current.accountStatus !== 'ACTIVE'
      )
        throw new ManagementError(
          'Votre compte doit être lecteur, actif et vérifié.',
        );
      const previous = current.authorProfile;
      if (
        previous &&
        (previous.approvalStatus !== 'REJECTED' || previous.publications.length)
      )
        throw new ManagementError(
          'Une candidature existe déjà pour ce compte.',
        );
      if (previous)
        await tx.authorProfile.update({
          where: { id: previous.id },
          data: {
            ...parsed.data,
            image: parsed.data.image || null,
            approvalStatus: 'PENDING',
            reviewedAt: null,
            reviewedById: null,
            rejectionReason: null,
          },
        });
      else
        await tx.authorProfile.create({
          data: {
            userId: user.id,
            ...parsed.data,
            image: parsed.data.image || null,
          },
        });
    });
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof ManagementError
          ? error.message
          : 'Envoi impossible. Réessayez.',
      values,
    };
  }
  revalidatePath('/compte');
  revalidatePath('/compte/devenir-auteur');
  return { ok: true, message: 'Votre candidature est enregistrée.' };
}
