import { auditActionLabel, auditEntityLabels, amountDA } from '@/lib/i18n/fr';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CatalogueChart, RegistrationsChart, RevenueChart } from '@/components/administration/charts/dashboard-charts';
import { dashboardMetrics } from '@/server/administration-metrics';
import { requireAdmin } from '@/server/authorization';

export const instant = false;
const panel = 'min-w-0 rounded-[20px] border border-wine bg-burgundy p-5 md:p-6';
export default async function Page({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await requireAdmin();
  const data = await dashboardMetrics(Number((await searchParams).days));
  const revenue = data.orders.reduce((sum, order) => sum + order.amountMinor, 0) / 100;
  const number = new Intl.NumberFormat('fr-DZ');
  const metrics = [
    ['Publications', data.publications.length, 'Total actuel'], ['Utilisateurs inscrits', data.users, 'Total actuel'],
    ['Auteurs approuvés', data.authors, 'Total actuel'], ['Revenus confirmés', amountDA(revenue * 100), `${data.period} derniers jours · hors UAT`],
  ] as const;
  return <main className="space-y-[18px] p-4 md:p-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-[.18em] text-rose">Administration · Pilotage</p><h1 className="font-serif text-4xl text-champagne">Vue d’ensemble</h1><p className="text-rose">Toute votre maison d’édition, en un regard.</p></div><nav aria-label="Période" className="flex flex-wrap gap-2">{[7,30,90].map(n => <Button asChild key={n} variant={data.period === n ? 'default' : 'outline'} size="sm"><Link href={`/administration?days=${n}`} aria-current={data.period === n ? 'page' : undefined}>{n} jours</Link></Button>)}</nav></header>
    <dl className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([label,value,hint]) => <div key={label} className={panel}><dt className="text-sm text-rose">{label}</dt><dd className="font-serif text-[34px] text-champagne">{value}</dd><p className="text-xs text-rose">{hint}</p></div>)}</dl>
    <div className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-4">{[['Titres publiés',data.status.PUBLISHED],['En révision',data.status.IN_REVIEW],['Commandes confirmées',data.orders.length],['Pass actifs',data.subscriptions]].map(([label,value]) => <div key={label} className="rounded-[20px] border border-wine bg-burgundy px-5 py-3"><span className="text-sm text-rose">{label}</span><strong className="ml-3 font-serif text-2xl text-champagne">{value}</strong></div>)}</div>
    <div className="grid gap-[18px] lg:grid-cols-2"><section className={panel}><h2 className="mb-4 font-serif text-2xl">Activité commerciale</h2><RevenueChart data={data.buckets}/></section><section className={panel}><h2 className="mb-4 font-serif text-2xl">Répartition du catalogue</h2><CatalogueChart counts={data.types as {BOOK:number;MAGAZINE:number;PRESS:number}}/></section><section className={panel}><h2 className="mb-4 font-serif text-2xl">État éditorial</h2>{[['PUBLISHED','Publiés'],['DRAFT','Brouillons'],['IN_REVIEW','En révision'],['ARCHIVED','Archivés']].map(([key,label]) => { const count = data.status[key]; const pct = data.publications.length ? count / data.publications.length * 100 : 0; return <div key={key} className="mb-4"><div className="flex justify-between text-sm"><span>{label}</span><span>{count} · {number.format(pct)} %</span></div><div className="mt-1 h-[10px] overflow-hidden rounded-full bg-wine"><div className="h-full rounded-full bg-[image:var(--progress-gradient)]" style={{width:`${pct}%`}}/></div></div>})}</section><section className={panel}><h2 className="mb-4 font-serif text-2xl">Évolution des inscriptions</h2><RegistrationsChart data={data.buckets}/></section></div>
    <section className={panel}><h2 className="mb-4 font-serif text-2xl">Actions rapides</h2><div className="flex flex-wrap gap-2">{[['Nouvelle publication','/administration/publications/nouveau'],['Nouvelle édition','/administration/editions/nouveau'],['Gérer les commandes','/administration/commandes'],['Examiner les soumissions','/administration/publications']].map(([label,href]) => <Button key={href} asChild variant="outline" size="sm"><Link href={href}>{label}</Link></Button>)}</div></section>
    <section className={panel}><h2 className="mb-4 font-serif text-2xl">Opérations éditoriales récentes</h2>{data.operations.length ? <ul className="space-y-2">{data.operations.map(op => <li key={op.id} className="border-t border-wine py-2 text-sm">{auditActionLabel(op.action, op.entityType)} · {auditEntityLabels[op.entityType] ?? "Élément"} · {new Intl.DateTimeFormat('fr-DZ',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Algiers'}).format(op.createdAt)}</li>)}</ul> : <p className="text-rose">Aucune opération récente.</p>}</section>
  </main>;
}
