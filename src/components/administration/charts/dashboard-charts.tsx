'use client';

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';

type Bucket = { date: string; publication: number; pass: number; registrations: number };
const colors = ['var(--champagne-gold)', 'var(--signature-copper)', 'var(--dusty-rose)'];
const formatDate = (value: string) => new Intl.DateTimeFormat('fr-DZ', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${value}T12:00:00Z`));
const money = (value: number) => `${new Intl.NumberFormat('fr-DZ').format(value)} DZD`;

export function RevenueChart({ data }: { data: Bucket[] }) {
  return <ChartContainer config={{ publication: { label: 'Publications', color: colors[0] }, pass: { label: 'Pass', color: colors[1] } }} className="h-64 w-full aspect-auto" role="img" aria-label="Revenus confirmés par jour, publications et Pass">
    <AreaChart data={data} margin={{ left: 0, right: 8 }}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="var(--champagne-gold)" stopOpacity={0.65}/><stop offset="100%" stopColor="var(--signature-copper)" stopOpacity={0.08}/></linearGradient></defs><CartesianGrid stroke="var(--muted-wine)" vertical={false}/><XAxis dataKey="date" tickFormatter={formatDate} minTickGap={24}/><YAxis width={44}/><Tooltip labelFormatter={(v) => formatDate(String(v))} formatter={(v, name) => [money(Number(v)), name === 'pass' ? 'Pass' : 'Publications']} contentStyle={{ background: 'var(--deep-burgundy)', border: '1px solid var(--muted-wine)', color: 'var(--paper-ivory)' }}/><Legend formatter={(v) => v === 'pass' ? 'Pass' : 'Publications'}/><Area dataKey="publication" stroke={colors[0]} fill="url(#revenueFill)"/><Area dataKey="pass" stroke={colors[1]} fill={colors[1]} fillOpacity={0.18}/></AreaChart>
  </ChartContainer>;
}

export function CatalogueChart({ counts }: { counts: { BOOK: number; MAGAZINE: number; PRESS: number } }) {
  const data = [{ name: 'Livres', value: counts.BOOK }, { name: 'Magazines', value: counts.MAGAZINE }, { name: 'Presse', value: counts.PRESS }];
  const total = data.reduce((sum, item) => sum + item.value, 0);
  return <div className="relative"><ChartContainer config={{ value: { label: 'Publications' } }} className="h-56 w-full aspect-auto" role="img" aria-label={`Catalogue : ${data.map((x) => `${x.name} ${x.value}`).join(', ')}`}><PieChart><Pie data={total ? data : [{ name: 'Aucune publication', value: 1 }]} dataKey="value" nameKey="name" innerRadius={62} outerRadius={88} stroke="var(--deep-burgundy)">{(total ? data : [data[0]]).map((item, i) => <Cell key={item.name} fill={total ? colors[i] : 'var(--muted-wine)'}/>)}</Pie><Tooltip contentStyle={{ background: 'var(--deep-burgundy)', border: '1px solid var(--muted-wine)' }}/></PieChart></ChartContainer><div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><strong className="font-serif text-4xl text-champagne">{total}</strong><span className="text-xs text-rose">publications</span></div><div className="flex flex-wrap justify-center gap-3 text-xs text-rose">{data.map((x, i) => <span key={x.name}><span style={{ color: colors[i] }}>●</span> {x.name} {x.value}</span>)}</div></div>;
}

export function RegistrationsChart({ data }: { data: Bucket[] }) {
  return <ChartContainer config={{ registrations: { label: 'Inscriptions', color: colors[0] } }} className="h-56 w-full aspect-auto" role="img" aria-label="Nouvelles inscriptions par jour"><BarChart data={data} margin={{ left: -20, right: 8 }}><defs><linearGradient id="registrationFill" x1="0" x2="1" y1="0" y2="1"><stop stopColor="var(--champagne-gold)"/><stop offset="100%" stopColor="var(--signature-copper)"/></linearGradient></defs><CartesianGrid stroke="var(--muted-wine)" vertical={false}/><XAxis dataKey="date" tickFormatter={formatDate} minTickGap={24}/><YAxis allowDecimals={false}/><Tooltip labelFormatter={(v) => formatDate(String(v))} contentStyle={{ background: 'var(--deep-burgundy)', border: '1px solid var(--muted-wine)' }}/><Bar dataKey="registrations" name="Inscriptions" fill="url(#registrationFill)" radius={[4, 4, 0, 0]}/></BarChart></ChartContainer>;
}
