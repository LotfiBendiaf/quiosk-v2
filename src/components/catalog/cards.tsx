import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PublicationCover } from '@/components/shared/design';
import { formatCurrency, type Publication } from '@/data/catalog';
export function PublicationCard({ publication }: { publication: Publication }) {
  return (
    <article className="flex min-w-0 flex-col rounded-[20px] border border-wine bg-burgundy p-5 sm:p-6">
      <Link href={`/publications/${publication.slug}`} aria-label={`Découvrir ${publication.title}`} className="block w-full">
        <div className="mx-auto max-w-[190px]"><PublicationCover title={publication.title} image={publication.image} /></div>
      </Link>
      <p className="mt-4 text-[11px] uppercase tracking-[.2em] text-champagne">{publication.type} · {publication.category.name}</p>
      <h3 className="mt-1 min-w-0 font-serif text-[22px] leading-tight wrap-break-word"><Link href={`/publications/${publication.slug}`} className="hover:text-champagne">{publication.title}</Link></h3>
      {(publication.author || publication.publisher) && <p className="mt-1 min-w-0 text-sm text-rose wrap-break-word">{publication.author?.name ?? publication.publisher?.name}</p>}
      <div className="mt-auto flex min-w-0 flex-wrap items-center gap-3 pt-5">
        {publication.priceMinor != null ? <span className="min-w-0 flex-1 font-serif text-[22px] text-champagne">{formatCurrency(publication.priceMinor)}</span> : <span className="min-w-0 flex-1 text-sm text-rose">{publication.type === 'magazine' ? 'Prix selon l’édition' : 'Consulter le titre'}</span>}
        <Button asChild size="sm"><Link href={`/publications/${publication.slug}`}>Découvrir</Link></Button>
      </div>
    </article>
  );
}
export function PressCard({ publication }: { publication: Publication }) {
  return <article className="flex min-w-0 flex-col rounded-[20px] border border-wine bg-burgundy p-5 sm:p-6">
    <Link href={`/publications/${publication.slug}`} className="block w-full"><div className="mx-auto max-w-[170px]"><PublicationCover title={publication.title} image={publication.image} /></div></Link>
    <p className="mt-4 text-[11px] uppercase tracking-[.2em] text-champagne">{publication.category.name}</p>
    <h3 className="mt-1 min-w-0 font-serif text-[22px] leading-tight wrap-break-word">{publication.title}</h3>
    <p className="mt-1 text-sm text-rose">Presse gratuite</p>
    <Button asChild className="mt-auto self-start"><Link href={`/publications/${publication.slug}`}>Découvrir l’édition</Link></Button>
  </article>;
}
