'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAuth, requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { publicEditionWhere } from '@/server/edition-policy';
export async function createOrder(form: FormData) {
  const user = await requireAuth();
  const db = getDb();
  const id = String(form.get('publicationId') || '');
  const plan = String(form.get('plan') || '');
  if (plan === 'DECOUVERTE' || plan === 'ILLIMITE') {
    const order = await db.purchaseOrder.create({
      data: {
        userId: user.id,
        plan,
        amountMinor: plan === 'DECOUVERTE' ? 150000 : 350000,
      },
    });
    redirect(`/commande/${order.id}`);
  }
  const issueId = String(form.get('issueId') || '');
  const issue = issueId
    ? await db.publicationIssue.findFirst({
        where: { id: issueId, publicationId: id, ...publicEditionWhere() },
      })
    : null;
  if (issueId && !issue) throw new Error('Édition indisponible');
  const p = await db.publication.findUnique({ where: { id } });
  if (
    !p ||
    p.status !== 'PUBLISHED' ||
    (p.type === 'MAGAZINE' && !issue) ||
    p.type === 'PRESS' ||
    (issue || p).accessClass !== 'PAID' ||
    !(issue || p).priceMinor
  )
    throw new Error('Publication indisponible');
  const order = await db.purchaseOrder.create({
    data: {
      userId: user.id,
      publicationId: id,
      issueId: issue?.id,
      amountMinor: (issue || p).priceMinor!,
    },
  });
  redirect(`/commande/${order.id}`);
}
export async function confirmOrder(form: FormData) {
  const admin = await requireAdmin();
  const id = String(form.get('id'));
  const verification = String(form.get('verification') || '').trim();
  if (verification.length < 8)
    throw new Error('Référence externe ou note de vérification requise.');
  const db = getDb();
  await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "PurchaseOrder" WHERE id = ${id} FOR UPDATE`;
    const order = await tx.purchaseOrder.findUnique({ where: { id } });
    if (!order || order.status !== 'PENDING') return;
    await tx.purchaseOrder.update({
      where: { id },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date(),
        confirmedById: admin.id,
        paymentVerification: verification,
      },
    });
    if (order.plan) {
      const expires = new Date();
      expires.setMonth(expires.getMonth() + 1);
      await tx.passSubscription.create({
        data: {
          orderId: id,
          userId: order.userId,
          plan: order.plan,
          expiresAt: expires,
        },
      });
    } else
      await tx.readingEntitlement.create({
        data: {
          orderId: id,
          userId: order.userId,
          publicationId: order.publicationId,
          issueId: order.issueId,
        },
      });
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: 'CONFIRM_PAYMENT',
        entityType: 'PurchaseOrder',
        entityId: id,
        metadata: { verification },
      },
    });
  });
  revalidatePath('/administration/commandes');
  revalidatePath('/salon');
}
