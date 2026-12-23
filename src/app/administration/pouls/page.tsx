import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { dashboardMetrics } from '@/server/administration-metrics';
import { requireAdmin } from '@/server/authorization';

const panel = 'min-w-0 rounded-[20px] border border-wine bg-burgundy p-5 md:p-6';
export default async function Page({ searchParams }: { searchParams: Promise<{ days?: string; sort?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const data = await dashboardMetrics(Number(params.days));
  const purchases = new Map<string,number>();
  for (const order of data.orders) { const id = order.publicationId ?? order.issue?.publicationId; if (id && !order.plan) purchases.set(id,(purchases.get(id) ?? 0)+1); }
  const readings = new Map<string,number>();
  for (const progress of data.readings) readings.set(progress.publicationId,(readings.get(progress.publicationId) ?? 0)+1);
  const publications = data.publications.map(p => ({ ...p, reads: readings.get(p.id) ?? 0, buys: purchases.get(p.id) ?? 0 })).sort((a,b) => params.sort === 'achats' ? b.buys-a.buys : b.reads-a.reads).slice(0,12);
  const buyers = new Set(data.orders.filter(o => !o.plan).map(o => o.userId)).size;
  const kpis = [['Visiteurs','—'],['Lecteurs du Kiosque','—'],['Acheteurs du Comptoir',buyers],['Lecteurs du Salon','—'],['Du Kiosque au Comptoir','—']];
  return <main className="space-y-[18px] p-4 md:p-6"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-[.18em] text-rose">Administration · Pilotage</p><h1 className="font-serif text-4xl text-champagne">Le pouls de la Maison</h1><p className="font-serif text-xl italic text-champagne">Qui lit, qui achète, qui revient.</p></div><nav aria-label="Période" className="flex gap-2">{[7,30,90].map(n => <Button key={n} asChild size="sm" variant={data.period===n?'default':'outline'}><Link href={`/administration/pouls?days=${n}`} aria-current={data.period===n?'page':undefined}>{n} jours</Link></Button>)}</nav></header>
    <p className="text-sm text-rose">Les visites et débuts de lecture ne disposent pas encore d’un historique fiable. « — » signifie données insuffisantes, pas zéro. Les achats excluent les simulations UAT.</p>
    <dl className="grid gap-[14px] sm:grid-cols-2 lg:grid-cols-5">{kpis.map(([label,value]) => <div key={label} className={panel}><dd className="font-serif text-[34px] text-champagne">{value}</dd><dt className="text-sm text-rose">{label}</dt></div>)}</dl>
    <div className="grid gap-[18px] lg:grid-cols-2"><section className={panel}><h2 className="mb-4 font-serif text-2xl">Le parcours client</h2><p className="text-sm text-rose">Aucune cohorte de visiteurs instrumentée pour cette période. Le parcours ne peut pas être calculé sans événements de navigation consentis et ordonnés.</p>{['Visiteurs','Kiosque du Jour','Comptoir','Salon'].map(label => <div key={label} className="mt-4"><div className="flex justify-between text-sm"><span>{label}</span><span>—</span></div><div className="mt-1 h-[10px] rounded-full bg-wine"/></div>)}</section>
    <section className={panel}><h2 className="mb-2 font-serif text-2xl">Ce qui se lit, ce qui se vend</h2><p className="mb-4 text-xs text-rose">Lectures : fiches de progression existantes, pas événements de lecture. Achats : commandes confirmées pendant la période, hors UAT.</p><div className="overflow-x-auto"><table className="w-full min-w-[420px] text-left text-sm"><thead className="text-xs uppercase tracking-wider text-rose"><tr><th className="p-2">Titre</th><th className="p-2">Espace</th><th className="p-2"><Link href={`?days=${data.period}&sort=lectures`} className="underline">Lectures</Link></th><th className="p-2"><Link href={`?days=${data.period}&sort=achats`} className="underline">Achats</Link></th></tr></thead><tbody>{publications.map(p => <tr key={p.id} className="border-t border-wine"><td className="p-2">{p.title}</td><td className="p-2 text-rose">{p.type==='BOOK'?'Livre':p.type==='PRESS'?'Presse':'Magazine'}</td><td className="p-2">{p.reads}</td><td className="p-2">{p.buys}</td></tr>)}</tbody></table>{!publications.length && <p className="p-3 text-rose">Aucune publication.</p>}</div></section></div>
    <section className={panel}><h2 className="mb-4 font-serif text-2xl">Derniers clients</h2><p className="text-sm text-rose">L’activité client détaillée nécessite un historique de lecture consenti. Aucun identifiant de visiteur anonyme n’est exposé.</p></section>
  </main>;
}
