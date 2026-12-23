'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import {
  managementTransaction,
  ManagementError,
  requireMutableAdmin,
} from '@/server/account-management';

export type ManagementResult = { ok: boolean; message: string };
const idSchema = z.string().min(1).max(128);
const reasonSchema = z.string().trim().min(10).max(1000);
const failure = (message: string): ManagementResult => ({ ok: false, message });

export async function manageAccount(
  _state: ManagementResult,
  form: FormData,
): Promise<ManagementResult> {
  const actor = await requireAdmin();
  const parsed = z
    .object({
      id: idSchema,
      operation: z.enum(['suspend', 'restore']),
      reason: reasonSchema,
    })
    .safeParse({
      id: form.get('id'),
      operation: form.get('operation'),
      reason: form.get('reason'),
    });
  if (!parsed.success)
    return failure('Indiquez une justification de 10 caractères minimum.');
  const { id, operation, reason } = parsed.data;
  if (id === actor.id)
    return failure('Vous ne pouvez pas modifier votre propre compte.');
  try {
    await managementTransaction(async (tx) => {
      await requireMutableAdmin(tx, actor.id);
      const target = await tx.user.findUnique({
        where: { id },
        select: {
          id: true,
          role: true,
          accountStatus: true,
          authorProfile: {
            select: {
              id: true,
              approvalStatus: true,
              publications: {
                where: { publication: { status: 'PUBLISHED' } },
                select: { publicationId: true },
                take: 1,
              },
            },
          },
        },
      });
      if (!target) throw new ManagementError('Compte introuvable.');
      if (operation === 'suspend') {
        if (target.accountStatus !== 'ACTIVE')
          throw new ManagementError('Ce compte est déjà suspendu.');
        if (
          target.role === 'ADMIN' &&
          (await tx.user.count({
            where: {
              role: 'ADMIN',
              accountStatus: 'ACTIVE',
              emailVerified: true,
            },
          })) <= 1
        )
          throw new ManagementError(
            'Le dernier administrateur actif ne peut pas être suspendu.',
          );
        if (
          target.role === 'AUTHOR' &&
          target.authorProfile?.publications.length
        )
          throw new ManagementError(
            'Un auteur ayant des publications publiées exige une décision éditoriale préalable.',
          );
        await tx.user.update({
          where: { id },
          data: {
            accountStatus: 'SUSPENDED',
            suspendedAt: new Date(),
            suspensionReason: reason,
            role: 'READER',
          },
        });
        if (target.role === 'AUTHOR' && target.authorProfile)
          await tx.authorProfile.update({
            where: { id: target.authorProfile.id },
            data: {
              approvalStatus: 'REJECTED',
              reviewedAt: new Date(),
              reviewedById: actor.id,
              rejectionReason: reason,
            },
          });
        await tx.session.deleteMany({ where: { userId: id } });
      } else {
        if (target.accountStatus !== 'SUSPENDED')
          throw new ManagementError('Ce compte est déjà actif.');
        await tx.user.update({
          where: { id },
          data: {
            accountStatus: 'ACTIVE',
            suspendedAt: null,
            suspensionReason: null,
          },
        });
      }
      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action:
            operation === 'suspend' ? 'ACCOUNT_SUSPENDED' : 'ACCOUNT_RESTORED',
          entityType: 'User',
          entityId: id,
          metadata: {
            reason,
            previousStatus: target.accountStatus,
            nextStatus: operation === 'suspend' ? 'SUSPENDED' : 'ACTIVE',
            previousRole: target.role,
            nextRole: operation === 'suspend' ? 'READER' : target.role,
          },
        },
      });
    });
  } catch (error) {
    return failure(
      error instanceof ManagementError
        ? error.message
        : 'Modification impossible. Réessayez.',
    );
  }
  revalidatePath('/administration/utilisateurs');
  revalidatePath(`/administration/utilisateurs/${id}`);
  revalidatePath('/administration/auteurs');
  return {
    ok: true,
    message: operation === 'suspend' ? 'Compte suspendu.' : 'Compte restauré.',
  };
}

export async function reviewAuthor(
  _state: ManagementResult,
  form: FormData,
): Promise<ManagementResult> {
  const actor = await requireAdmin();
  const parsed = z
    .object({
      id: idSchema,
      operation: z.enum(['approve', 'reject']),
      reason: z.string().trim().max(1000),
    })
    .safeParse({
      id: form.get('id'),
      operation: form.get('operation'),
      reason: form.get('reason'),
    });
  if (
    !parsed.success ||
    (parsed.data.operation === 'reject' && parsed.data.reason.length < 10)
  )
    return failure(
      'Un refus exige une justification de 10 caractères minimum.',
    );
  const { id, operation, reason } = parsed.data;
  try {
    await managementTransaction(async (tx) => {
      await requireMutableAdmin(tx, actor.id);
      const profile = await tx.authorProfile.findUnique({
        where: { id },
        select: {
          id: true,
          userId: true,
          approvalStatus: true,
          user: {
            select: { role: true, accountStatus: true, emailVerified: true },
          },
        },
      });
      if (!profile || profile.approvalStatus !== 'PENDING')
        throw new ManagementError('Cette candidature n’est plus en attente.');
      if (
        profile.userId === actor.id ||
        profile.user.role !== 'READER' ||
        profile.user.accountStatus !== 'ACTIVE' ||
        !profile.user.emailVerified
      )
        throw new ManagementError('Le compte candidat n’est pas éligible.');
      await tx.authorProfile.update({
        where: { id },
        data: {
          approvalStatus: operation === 'approve' ? 'APPROVED' : 'REJECTED',
          reviewedAt: new Date(),
          reviewedById: actor.id,
          rejectionReason: operation === 'reject' ? reason : null,
        },
      });
      if (operation === 'approve')
        await tx.user.update({
          where: { id: profile.userId },
          data: { role: 'AUTHOR' },
        });
      if (operation === 'approve')
        await tx.session.deleteMany({ where: { userId: profile.userId } });
      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          action:
            operation === 'approve' ? 'AUTHOR_APPROVED' : 'AUTHOR_REJECTED',
          entityType: 'AuthorProfile',
          entityId: id,
          metadata: {
            targetUserId: profile.userId,
            previousStatus: 'PENDING',
            nextStatus: operation === 'approve' ? 'APPROVED' : 'REJECTED',
            previousRole: 'READER',
            nextRole: operation === 'approve' ? 'AUTHOR' : 'READER',
            reason: operation === 'reject' ? reason : undefined,
          },
        },
      });
    });
  } catch (error) {
    return failure(
      error instanceof ManagementError
        ? error.message
        : 'Décision impossible. Réessayez.',
    );
  }
  revalidatePath('/administration/auteurs');
  revalidatePath(`/administration/auteurs/${id}`);
  revalidatePath('/administration/utilisateurs');
  return {
    ok: true,
    message:
      operation === 'approve'
        ? 'Candidature approuvée.'
        : 'Candidature refusée.',
  };
}
