import Form from 'next/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  EmptyState,
} from '@/components/shared/design';
import { PublicationCard } from '@/components/catalog/cards';
import { listPublications } from '@/server/catalog';
export const metadata = {
  title: 'Le Comptoir',
  description: 'Livres et magazines du catalogue de démonstration Quiosk.',
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    categorie?: string;
    q?: string;
    tri?: string;
  }>;
}) {
  const s = await searchParams;
  const { items: filtered, count } = await listPublications(s, 'comptoir');
  const categories = [
    'Roman',
    'Essai',
    'Jeunesse',
    'Culture',
    'Économie',
    'Sciences',
  ];
  return (
    <Container className="py-16 sm:py-24">
      <Eyebrow>Livres & magazines · Catalogue de démonstration</Eyebrow>
      <EditorialHeading className="mt-6">
        Le <em className="text-champagne">Comptoir.</em>
      </EditorialHeading>
      <p className="mt-6 text-rose">
        Parcourez les titres ; prix indicatifs, extraits et achat indisponibles
        pour le moment.
      </p>
      <Form
        action="/comptoir"
        className="my-12 grid gap-3 border-y border-wine py-6 sm:grid-cols-2 lg:grid-cols-5"
      >
        <Label className="text-sm">
          Rechercher
          <Input
            name="q"
            defaultValue={s.q}
            placeholder="Titre ou auteur"
            className="mt-2 w-full border-wine bg-ink"
          />
        </Label>
        <Label className="text-sm">
          Type
          <select
            name="type"
            defaultValue={s.type ?? ''}
            className="mt-2 w-full border-wine bg-ink"
          >
            <option value="">Tous</option>
            <option value="livre">Livres</option>
            <option value="magazine">Magazines</option>
          </select>
        </Label>
        <Label className="text-sm">
          Catégorie
          <select
            name="categorie"
            defaultValue={
              categories.includes(s.categorie ?? '') ? s.categorie : ''
            }
            className="mt-2 w-full border-wine bg-ink"
          >
            <option value="">Toutes</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Label>
        <Label className="text-sm">
          Trier
          <select
            name="tri"
            defaultValue={s.tri ?? ''}
            className="mt-2 w-full border-wine bg-ink"
          >
            <option value="">Sélection</option>
            <option value="titre">Titre</option>
            <option value="prix">Prix croissant</option>
          </select>
        </Label>
        <Button className="self-end rounded-full bg-champagne px-5 py-3 text-sm font-semibold text-ink">
          Appliquer
        </Button>
      </Form>
      <p className="mb-5 text-sm text-rose">
        {count} publication{filtered.length > 1 ? 's' : ''}
      </p>
      {filtered.length ? (
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <PublicationCard key={p.id} publication={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Aucun résultat"
          description="Essayez une recherche ou des filtres différents."
        />
      )}
    </Container>
  );
}
