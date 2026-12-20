import 'server-only';
import { getDb } from './db';
export async function fulfillOrder(db: ReturnType<typeof getDb>, id: string, actorId: string, verification: string) {
  await db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "PurchaseOrder" WHERE id = ${id} FOR UPDATE`;
    const order = await tx.purchaseOrder.findUnique({ where: { id } });
    if (!order || order.status !== 'PENDING') return;
    await tx.purchaseOrder.update({
      where: { id },
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date(),
        confirmedById: actorId,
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
        actorId: actorId,
        action: 'CONFIRM_PAYMENT',
        entityType: 'PurchaseOrder',
        entityId: id,
        metadata: { verification },
      },
    });
  });
}
