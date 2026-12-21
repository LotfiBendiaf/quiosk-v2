import Link from 'next/link';
import { requireAuthor } from '@/server/authorization';
import { getDb } from '@/server/db';
import { buttonVariants } from '@/components/ui/button';

function periodStart(days: number) { return new Date(Date.now() - days * 86400000); }
function monthStart() { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); }
const labels = { DRAFT: 'Brouillon', IN_REVIEW: 'En révision', PUBLISHED: 'Publié', ARCHIVED: 'Archivé' };
export default async function Page({ searchParams }: { searchParams: Promise<{ jours?: string }> }) {
  const user = await requireAuthor();
  const db = getDb();
  const profile = await db.authorProfile.findUniqueOrThrow({ where: { userId: user.id } });
  const days = [7, 30, 90].includes(Number((await searchParams).jours)) ? Number((await searchParams).jours) : 30;
  const selectedSince = periodStart(days);
  const since = new Date(Math.min(selectedSince.getTime(), monthStart().getTime()));
  const confirmedWhere = { status: 'CONFIRMED' as const, confirmedAt: { gte: since }, NOT: { paymentVerification: { startsWith: 'UAT-SIMULATED:' } } };
  const publications = await db.publication.findMany({
    where: { authors: { some: { authorId: profile.id } } },
    include: {
      issues: { include: { orders: { where: confirmedWhere } } },
      orders: { where: confirmedWhere },
      progress: { select: { userId: true } },
    },
    orderBy: { updatedAt: 'desc' },
  });
  const sales = publications.flatMap(p => [...p.orders, ...p.issues.flatMap(i => i.orders)]);
  const periodSales = sales.filter(o => o.confirmedAt && o.confirmedAt >= selectedSince);
  const reads = publications.reduce((sum, p) => sum + p.progress.length, 0);
  const revenue = periodSales.reduce((sum, o) => sum + o.amountMinor, 0);
  const kpis = [
    ['Ventes ce mois', String(sales.filter(o => o.confirmedAt && o.confirmedAt >= monthStart()).length)],
    ['Lectures suivies', String(reads)],
    ['Revenus générés', `${(revenue / 100).toLocaleString('fr-DZ')} DZD`],
    ['Publications publiées', String(publications.filter(p => p.status === 'PUBLISHED').length)],
    ['Publications en révision', String(publications.filter(p => p.status === 'IN_REVIEW').length)],
  ];
  return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
    <p className="text-sm text-champagne">Espace auteurs</p><h1 className="font-serif text-4xl sm:text-5xl">Votre plume, notre vitrine</h1><p>Publiez, vendez, soyez lu.</p>
    <div className="mt-5 flex gap-2" aria-label="Période des ventes">{[7,30,90].map(n => <Link key={n} href={`/auteur?jours=${n}`} aria-current={days === n ? 'page' : undefined} className={buttonVariants({ variant: days === n ? 'primary' : 'outline', size: 'sm' })}>{n} jours</Link>)}</div>
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{kpis.map(([label, value]) => <div key={label} className="rounded-[20px] border border-border bg-card p-4"><p className="text-xs uppercase tracking-wide">{label}</p><p className="mt-2 font-serif text-3xl text-champagne">{value}</p></div>)}</div>
    <p className="mt-2 text-xs text-muted-foreground">Revenus bruts des ventes confirmées sur {days} jours, pas un montant payable à l’auteur. Les lectures suivies représentent les profils ayant ouvert un titre, sans historique périodique fiable.</p>
    <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(300px,1fr)_minmax(0,1.5fr)]">
      <section className="rounded-[20px] border border-border bg-card p-5"><h2 className="font-serif text-3xl">Publier un titre</h2><p className="mt-2 text-sm">Préparez votre dossier et transmettez-le à l’équipe éditoriale. Aucun titre n’est publié automatiquement.</p><Link href="/auteur/soumettre" className={`${buttonVariants()} mt-5`}>Préparer une publication</Link></section>
      <section className="min-w-0 rounded-[20px] border border-border bg-card p-5"><h2 className="font-serif text-3xl">Mes publications</h2><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead><tr><th>Titre</th><th>Type</th><th>Statut</th><th>Lectures</th><th>Ventes</th><th>Revenus bruts</th><th>Mise à jour</th></tr></thead><tbody>{publications.map(p => { const orders = [...p.orders, ...p.issues.flatMap(i => i.orders)].filter(o => o.confirmedAt && o.confirmedAt >= selectedSince); return <tr key={p.id} className="border-t border-border"><td className="py-3">{p.title}</td><td>{p.type}</td><td>{labels[p.status]}</td><td>{p.progress.length}</td><td>{orders.length}</td><td>{(orders.reduce((s,o) => s + o.amountMinor,0)/100).toLocaleString('fr-DZ')} DZD</td><td>{p.updatedAt.toLocaleDateString('fr-DZ')}</td></tr>; })}</tbody></table>{publications.length === 0 && <p className="py-4">Aucune publication pour le moment.</p>}</div></section>
    </div>
  </main>;
}
