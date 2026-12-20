import { requireAuth } from '@/server/authorization';
import { getDb } from '@/server/db';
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
        {order.publication?.title || order.plan} ·{' '}
        {(order.amountMinor / 100).toLocaleString('fr-DZ')} DZD
      </p>
      <p>
        Statut :{' '}
        {order.status === 'PENDING'
          ? 'En attente de confirmation du paiement'
          : 'Paiement confirmé'}
      </p>
      <p className="mt-5">
        Pour régler cette commande, contactez l’équipe Quiosk en indiquant sa
        référence. L’accès sera activé uniquement après vérification
        administrative du paiement.
      </p>
    </main>
  );
}
