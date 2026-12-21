import Form from 'next/form';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Container, EditorialHeading, Eyebrow, EmptyState } from '@/components/shared/design';
import { PublicationCard } from '@/components/catalog/cards';
import { listPublications } from '@/server/catalog';
import { getDb } from '@/server/db';
import { cn } from '@/lib/utils';
export const metadata = { title: 'Le Comptoir', description: 'Livres et magazines du Comptoir Quiosk.' };
export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string; categorie?: string; q?: string; tri?: string; page?: string }> }) {
  const s = await searchParams;
  const [{ items, count, page }, categories] = await Promise.all([
    listPublications(s, 'comptoir'),
    getDb().category.findMany({
      where: { publications: { some: { publication: { status: 'PUBLISHED', type: { in: ['BOOK', 'MAGAZINE'] } } } } },
      orderBy: { name: 'asc' }, select: { slug: true, name: true },
    }),
  ]);
  const query = (nextPage: number) => `/comptoir?${new URLSearchParams({ ...Object.fromEntries(Object.entries(s).filter(([key, value]) => key !== 'page' && typeof value === 'string' && value)), page: String(nextPage) })}`;
  const selectClass = 'min-h-11 min-w-0 rounded-lg border border-wine bg-ink px-3 text-sm text-ivory focus-visible:outline-champagne';
  return (
    <Container className="py-10 sm:py-16">
      <Eyebrow>Livres et magazines · À l’unité</Eyebrow>
      <EditorialHeading className="mt-3">Le Comptoir</EditorialHeading>
      <p className="mt-2 font-serif text-xl italic text-champagne">Ce qu’on aime, on le garde.</p>
      <nav aria-label="Types de publications" className="mt-8 flex flex-wrap gap-2">
        {[[undefined, 'Tous'], ['livre', 'Livres'], ['magazine', 'Magazines']].map(([type, label]) => {
          const params = new URLSearchParams();
          if (type) params.set('type', type);
          for (const key of ['q', 'categorie', 'tri'] as const) if (s[key]) params.set(key, s[key]!);
          const active = (s.type || undefined) === type;
          return <Button key={label} asChild variant={active ? 'default' : 'secondary'}><Link href={`/comptoir${params.size ? `?${params}` : ''}`} aria-current={active ? 'page' : undefined}>{label}</Link></Button>;
        })}
      </nav>
      <Form action="/comptoir" className="my-6 flex flex-wrap items-end gap-3 rounded-[20px] border border-wine bg-burgundy p-4 sm:p-6">
        {s.type && <input type="hidden" name="type" value={s.type} />}
        <label className="min-w-[200px] flex-1 text-xs text-rose">Rechercher
          <span className="relative mt-2 block"><Search aria-hidden="true" className="absolute top-3 left-3 size-4 text-rose" /><Input name="q" defaultValue={s.q} placeholder="Titre, auteur ou éditeur" className="w-full border-wine bg-ink pl-10" /></span>
        </label>
        <label className="flex min-w-[150px] flex-1 flex-col gap-2 text-xs text-rose">Catégorie
          <select name="categorie" defaultValue={s.categorie ?? ''} className={selectClass}><option value="">Toutes</option>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
        </label>
        <label className="flex min-w-[150px] flex-1 flex-col gap-2 text-xs text-rose">Trier
          <select name="tri" defaultValue={s.tri ?? ''} className={selectClass}><option value="">Sélection</option><option value="titre">Titre</option><option value="prix">Prix croissant</option></select>
        </label>
        <Button type="submit">Appliquer</Button>
        <Button asChild variant="secondary"><Link href="/comptoir">Réinitialiser</Link></Button>
      </Form>
      <p className="mb-5 text-sm text-rose">{count} résultat{count > 1 ? 's' : ''}</p>
      {items.length ? <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,270px),1fr))] gap-[18px]">{items.map((p) => <PublicationCard key={p.id} publication={p} />)}</div> : <EmptyState title="Aucun résultat" description="Essayez une recherche ou des filtres différents." />}
      {count > 24 && <nav aria-label="Pagination du Comptoir" className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {page > 1 && <Link className={cn(buttonVariants({ variant: 'secondary' }))} href={query(page - 1)}>Précédent</Link>}
        <span className="text-sm text-rose">Page {page} sur {Math.ceil(count / 24)}</span>
        {page * 24 < count && <Link className={cn(buttonVariants({ variant: 'secondary' }))} href={query(page + 1)}>Suivant</Link>}
      </nav>}
    </Container>
  );
}
