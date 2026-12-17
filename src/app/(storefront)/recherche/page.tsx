import Form from 'next/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  EmptyState,
} from '@/components/shared/design';
import { listPublications } from '@/server/catalog';
export const metadata = {
  title: 'Recherche',
  description: 'Rechercher dans le catalogue de démonstration Quiosk.',
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const q = (await searchParams).q?.trim() ?? '';
  const { items: results, count } = q
    ? await listPublications({ q })
    : { items: [], count: 0 };
  return (
    <Container className="py-16 sm:py-24">
      <Eyebrow>Explorer les publications</Eyebrow>
      <EditorialHeading className="mt-5">Recherche.</EditorialHeading>
      <Form
        action="/recherche"
        role="search"
        className="my-10 flex max-w-2xl gap-3"
      >
        <Label htmlFor="recherche" className="sr-only">
          Titre, auteur ou catégorie
        </Label>
        <Input
          id="recherche"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Titre, auteur ou catégorie"
          className="min-w-0 flex-1 border-wine bg-burgundy"
        />
        <Button className="rounded-full bg-champagne px-5 font-semibold text-ink">
          Chercher
        </Button>
      </Form>
      {q ? (
        results.length ? (
          <>
            <p className="mb-6 text-sm text-rose">
              {count} résultat{results.length > 1 ? 's' : ''} pour « {q} »
            </p>
            <ul className="divide-y divide-wine">
              {results.map((p) => (
                <li key={p.id} className="py-5">
                  <Link
                    href={`/publications/${p.slug}`}
                    className="font-serif text-3xl hover:text-champagne"
                  >
                    {p.title}
                  </Link>
                  <p className="text-sm text-rose">
                    {p.type} · {p.category.name} ·{' '}
                    {p.author?.name ??
                      p.publisher?.name ??
                      'Édition de démonstration'}
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <EmptyState
            title="Aucun résultat"
            description="Essayez un autre titre, auteur ou thème."
          />
        )
      ) : (
        <p className="text-rose">
          Recherchez un livre, un magazine ou un titre de presse.
        </p>
      )}
    </Container>
  );
}
