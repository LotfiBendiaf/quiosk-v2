import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PublicationCover, StatusBadge } from '@/components/shared/design';
import { formatCurrency, type Publication } from '@/data/catalog';
export function PublicationCard({ publication }: { publication: Publication }) {
  return (
    <article className="group min-w-0">
      <Link
        href={`/publications/${publication.slug}`}
        aria-label={`Découvrir ${publication.title}`}
      >
        <PublicationCover title={publication.title} image={publication.image} />
      </Link>
      <p className="mt-5 text-xs uppercase tracking-[.2em] text-champagne">
        {publication.type} · {publication.category.name}
      </p>
      <h3 className="mt-2 font-serif text-3xl leading-none">
        <Link
          href={`/publications/${publication.slug}`}
          className="hover:text-champagne"
        >
          {publication.title}
        </Link>
      </h3>
      <p className="mt-2 text-sm text-rose">
        {publication.author?.name ??
          publication.publisher?.name ??
          'Édition de démonstration'}
      </p>
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-wine pt-3">
        <span className="text-sm text-champagne">
          {publication.priceMinor
            ? `${formatCurrency(publication.priceMinor)} · indicatif`
            : publication.type === 'livre'
              ? 'Accès offert envisagé'
              : 'Prix selon le numéro'}
        </span>
        <Link
          href={`/publications/${publication.slug}`}
          className="text-sm underline underline-offset-4"
        >
          Voir <ArrowUpRight className="inline size-4" />
        </Link>
      </div>
    </article>
  );
}
export function PressCard({ publication }: { publication: Publication }) {
  return (
    <article className="grid grid-cols-[78px_1fr] gap-5 border-t border-wine py-5 sm:grid-cols-[100px_1fr]">
      <Link href={`/publications/${publication.slug}`}>
        <PublicationCover title={publication.title} image={publication.image} />
      </Link>
      <div>
        <StatusBadge>Accès gratuit prévu</StatusBadge>
        <p className="mt-3 text-xs uppercase tracking-widest text-rose">
          {publication.category.name}
        </p>
        <h3 className="mt-1 font-serif text-2xl sm:text-3xl">
          <Link
            href={`/publications/${publication.slug}`}
            className="hover:text-champagne"
          >
            {publication.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-rose">{publication.description}</p>
        <Link
          href={`/publications/${publication.slug}`}
          className="mt-3 inline-block text-sm text-champagne underline underline-offset-4"
        >
          Découvrir l’édition
        </Link>
      </div>
    </article>
  );
}
