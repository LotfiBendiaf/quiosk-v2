'use server';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/server/authorization';
import { getDb } from '@/server/db';
import { fulfillOrder } from '@/server/order-fulfillment';
export async function simulateUatPayment(form: FormData) {
  if (
    process.env.APP_ENV !== 'uat' ||
    process.env.ENABLE_UAT_PAYMENTS !== 'true'
  )
    throw new Error('Simulation désactivée.');
  const target = process.env.UAT_DATABASE_URL;
  if (
    !target ||
    target !== process.env.DATABASE_URL ||
    !process.env.UAT_DB_HOST ||
    !process.env.UAT_DB_NAME
  )
    throw new Error('Base UAT non vérifiée.');
  const url = new URL(target);
  if (
    url.hostname !== process.env.UAT_DB_HOST ||
    decodeURIComponent(url.pathname.slice(1)) !== process.env.UAT_DB_NAME ||
    process.env.UAT_CONFIRM !==
      `uat:${url.hostname}/${process.env.UAT_DB_NAME}` ||
    process.env.UAT_BRANCH_ID !== 'br-billowing-shape-bdweawp9' ||
    process.env.UAT_ENDPOINT_ID !== 'ep-fancy-brook-bdrfi3nl' ||
    url.hostname !== 'ep-fancy-brook-bdrfi3nl-pooler.c-8.us-east-2.aws.neon.tech'
  )
    throw new Error('Cible UAT non vérifiée.');
  const user = await requireAuth();
  const allowed = [
    process.env.UAT_READER_EMAIL,
    process.env.UAT_SUBSCRIBER_EMAIL,
    process.env.UAT_AUTHOR_EMAIL,
    process.env.UAT_ADMIN_EMAIL,
  ];
  if (!allowed.includes(user.email) || !user.name.startsWith('[UAT]'))
    throw new Error('Compte UAT requis.');
  const db = getDb();
  const identity = await db.$queryRaw<
    Array<{ name: string }>
  >`SELECT current_database() AS name`;
  if (identity[0]?.name !== process.env.UAT_DB_NAME)
    throw new Error('Identité de base UAT non vérifiée.');
  const id = String(form.get('id') || '');
  const order = await db.purchaseOrder.findFirst({
    where: { id, userId: user.id, status: 'PENDING' },
  });
  if (!order) throw new Error('Commande UAT en attente introuvable.');
  const admin = await db.user.findUnique({
    where: { email: process.env.UAT_ADMIN_EMAIL || '' },
  });
  if (!admin || admin.role !== 'ADMIN' || !admin.name.startsWith('[UAT]'))
    throw new Error('Administrateur UAT manquant.');
  await fulfillOrder(db, id, admin.id, `UAT-SIMULATED:${user.id}`);
  revalidatePath(`/commande/${id}`);
  revalidatePath('/salon');
}
