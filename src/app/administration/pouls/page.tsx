import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  await requireAdmin();
  const days = Number((await searchParams).days) || 30;
  const period = [7, 30, 90].includes(days) ? days : 30;
  const since = new Date();
  since.setDate(since.getDate() - period);
  const db = getDb();
  const [readings, bookSales, passSales, active] = await Promise.all([
    db.readingProgress.count({ where: { updatedAt: { gte: since } } }),
    db.purchaseOrder.aggregate({
      where: { status: 'CONFIRMED', plan: null, confirmedAt: { gte: since } },
      _count: true,
      _sum: { amountMinor: true },
    }),
    db.purchaseOrder.aggregate({
      where: {
        status: 'CONFIRMED',
        plan: { not: null },
        confirmedAt: { gte: since },
      },
      _count: true,
      _sum: { amountMinor: true },
    }),
    db.passSubscription.count({ where: { expiresAt: { gt: new Date() } } }),
  ]);
  return (
    <main className="p-8">
      <h1 className="font-serif text-4xl">Le Pouls</h1>
      <nav className="mt-6 flex gap-4">
        {[7, 30, 90].map((n) => (
          <a
            key={n}
            href={`/administration/pouls?days=${n}`}
            aria-current={period === n ? 'page' : undefined}
            className="underline"
          >
            {n} jours
          </a>
        ))}
      </nav>
      <p className="mt-4 text-sm">
        Période glissante de {period} jours. Lectures : fiches de progression
        mises à jour, et non visiteurs uniques. Montants : commandes confirmées
        à leur date de confirmation.
      </p>
      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          ['Lectures enregistrées', readings],
          ['Achats de publications confirmés', bookSales._count],
          [
            'Montant des publications (DZD)',
            (bookSales._sum.amountMinor || 0) / 100,
          ],
          ['Paiements Pass confirmés', passSales._count],
          ['Montant des Pass (DZD)', (passSales._sum.amountMinor || 0) / 100],
          ['Pass actuellement actifs', active],
        ].map(([label, value]) => (
          <div key={label} className="rounded border p-4">
            <dt>{label}</dt>
            <dd className="text-2xl">{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
