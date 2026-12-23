'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAuth, requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { publicEditionWhere } from '@/server/edition-policy';
import { fulfillOrder } from '@/server/order-fulfillment';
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
  await fulfillOrder(db, id, admin.id, verification);
  revalidatePath('/administration/commandes');
  revalidatePath('/salon');
}
