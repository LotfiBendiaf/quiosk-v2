import Link from 'next/link';
import { Button } from '@/components/ui/button';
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
    <main className="space-y-6 p-4 sm:p-8">
      <div><h1 className="font-serif text-4xl text-champagne">Le pouls de la Maison</h1><p className="font-serif text-xl italic text-champagne">Qui lit, qui achète, qui revient.</p></div>
      <nav className="flex flex-wrap gap-2">
        {[7, 30, 90].map((n) => (
          <Button asChild key={n} variant={period === n ? 'default' : 'secondary'}><Link
            href={`/administration/pouls?days=${n}`}
            aria-current={period === n ? 'page' : undefined}
            >
            {n} jours
          </Link></Button>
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
          <div key={label} className="min-w-0 rounded-[20px] border border-wine bg-burgundy p-6">
            <dt className="text-sm text-rose">{label}</dt>
            <dd className="font-serif text-4xl text-champagne">{value}</dd>
          </div>
        ))}
      </dl>
    </main>
  );
}
