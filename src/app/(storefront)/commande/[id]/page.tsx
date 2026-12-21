import { amountDA, fr } from '@/lib/i18n/fr';
import { requireAuth } from '@/server/authorization';
import { getDb } from '@/server/db';
import { simulateUatPayment } from './uat-action';
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;
  const order = await getDb().purchaseOrder.findFirst({
    where: { id, userId: user.id },
    include: { publication: true },
  });
  if (!order) return <main className="p-10">Commande introuvable.</main>;
  return (
    <main className="mx-auto max-w-2xl p-10">
      <h1 className="font-serif text-4xl">Commande {order.id}</h1>
      <p>
        {order.publication?.title || (order.plan ? fr.passPlan[order.plan] : "—")} ·{' '}
        {amountDA(order.amountMinor)}
      </p>
      <p>
        Statut :{' '}
        {order.status === 'PENDING'
          ? 'En attente de confirmation du paiement'
          : 'Paiement confirmé'}
      </p>
      {process.env.APP_ENV === 'uat' &&
        process.env.ENABLE_UAT_PAYMENTS === 'true' &&
        order.status === 'PENDING' &&
        [
          process.env.UAT_READER_EMAIL,
          process.env.UAT_SUBSCRIBER_EMAIL,
          process.env.UAT_AUTHOR_EMAIL,
          process.env.UAT_ADMIN_EMAIL,
        ].includes(user.email) && (
          <form action={simulateUatPayment} className="mt-5">
            <input type="hidden" name="id" value={order.id} />
            <button className="rounded border p-3">
              Simuler le paiement UAT — aucun débit réel
            </button>
          </form>
        )}
      <p className="mt-5">
        Pour régler cette commande, contactez l’équipe Quiosk en indiquant sa
        référence. L’accès sera activé uniquement après vérification
        administrative du paiement.
      </p>
    </main>
  );
}
