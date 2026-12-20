import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { confirmOrder } from '@/app/(storefront)/commande/actions';
export default async function Page() {
  await requireAdmin();
  const orders = await getDb().purchaseOrder.findMany({
    take: 100,
    orderBy: { createdAt: 'desc' },
    include: { user: true, publication: true },
  });
  return (
    <main className="p-8">
      <h1 className="font-serif text-4xl">Commandes</h1>
      <ul className="mt-8 space-y-4">
        {orders.map((o) => (
          <li key={o.id} className="rounded border p-4">
            <p>
              {o.user.email} · {o.publication?.title || o.plan} ·{' '}
              {(o.amountMinor / 100).toLocaleString('fr-DZ')} DZD · {o.status}
            </p>
            {o.status === 'PENDING' && (
              <form action={confirmOrder}>
                <input type="hidden" name="id" value={o.id} />
                <label>
                  Référence externe ou note de vérification{' '}
                  <input
                    name="verification"
                    required
                    minLength={8}
                    className="border p-2"
                  />
                </label>
                <button className="underline">
                  Confirmer le paiement vérifié
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
