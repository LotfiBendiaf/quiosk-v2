'use client';
import { MediaUpload } from '@/components/media-upload';
import Image from 'next/image';
import Link from 'next/link';
import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { savePublication } from './crud-actions';
import { slugify } from '@/lib/slug';
import { isTrustedCover } from '@/server/publication-input';
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldDescription,
  FieldError,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { MultiSelect } from '@/components/multi-select';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type {
  Publication,
  AuthorProfile,
  Category,
  Publisher,
} from '@/generated/prisma/client';

type RecordData = Publication & {
  authors: { authorId: string }[];
  categories: { categoryId: string }[];
};
function Submit({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending}>
      {pending && <Spinner />}
      {editing ? 'Enregistrer les modifications' : 'Enregistrer le brouillon'}
    </Button>
  );
}
const selectClass =
  'flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm';
export function PublicationForm({
  publication,
  authors,
  categories,
  publishers,
}: {
  publication?: RecordData;
  authors: Pick<AuthorProfile, 'id' | 'displayName'>[];
  categories: Pick<Category, 'id' | 'name'>[];
  publishers: Pick<Publisher, 'id' | 'name'>[];
}) {
  const [state, action] = useActionState(savePublication, {
    ok: false,
    message: '',
  });
  const router = useRouter();
  const [authorIds, setAuthorIds] = useState(
    publication?.authors.map((x) => x.authorId) ?? [],
  );
  const [categoryIds, setCategoryIds] = useState(
    publication?.categories.map((x) => x.categoryId) ?? [],
  );
  const [dirty, setDirty] = useState(false);
  const [title, setTitle] = useState(publication?.title ?? '');
  const [slug, setSlug] = useState(publication?.slug ?? '');
  const [slugManual, setSlugManual] = useState(!!publication);
  const [cover, setCover] = useState(publication?.coverImage ?? '');
  const [access, setAccess] = useState(publication?.accessClass ?? 'PAID');
  const [paidPrice, setPaidPrice] = useState(
    (state.values?.priceDzd as string | undefined) ??
      (publication?.priceMinor
        ? (publication.priceMinor / 100).toFixed(2)
        : ''),
  );
  useEffect(() => {
    if (!state.message) return;
    if (state.ok) {
      toast.success(state.message);
      queueMicrotask(() => setDirty(false));
      router.refresh();
      if (state.id) router.push(`/administration/publications/${state.id}`);
    } else toast.error(state.message);
  }, [state, router]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const error = (name: string) => (
    <FieldError
      errors={state.errors?.[name]?.map((message) => ({ message }))}
    />
  );
  return (
    <form action={action} onChange={() => setDirty(true)} className="space-y-6">
      {publication && (
        <>
          <input type="hidden" name="id" value={publication.id} />
          <input
            type="hidden"
            name="version"
            value={publication.updatedAt.toISOString()}
          />
        </>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Informations générales</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup className="grid gap-5 md:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="title">Titre</FieldLabel>
              <Input
                id="title"
                name="title"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugManual) setSlug(slugify(e.target.value));
                }}
              />
              {error('title')}
            </Field>
            <Field>
              <FieldLabel htmlFor="subtitle">Sous-titre</FieldLabel>
              <Input
                id="subtitle"
                name="subtitle"
                defaultValue={
                  (state.values?.subtitle as string | undefined) ??
                  publication?.subtitle ??
                  ''
                }
              />
              {error('subtitle')}
            </Field>
            <Field>
              <FieldLabel htmlFor="slug">Slug</FieldLabel>
              <Input
                id="slug"
                name="slug"
                required
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugManual(true);
                }}
              />
              <FieldDescription>
                Identifiant unique dans les URL publiques.
              </FieldDescription>
              {error('slug')}
            </Field>
            <Field>
              <FieldLabel htmlFor="language">Langue</FieldLabel>
              <Input
                id="language"
                name="language"
                defaultValue={
                  (state.values?.language as string | undefined) ??
                  publication?.language ??
                  'fr'
                }
                required
              />
              {error('language')}
            </Field>
            <Field>
              <FieldLabel htmlFor="type">Type</FieldLabel>
              <select
                id="type"
                name="type"
                className={selectClass}
                defaultValue={
                  (state.values?.type as string | undefined) ??
                  publication?.type ??
                  'BOOK'
                }
              >
                <option value="BOOK">Livre</option>
                <option value="MAGAZINE">Magazine</option>
                <option value="PRESS">Presse</option>
              </select>
              {error('type')}
            </Field>
            <Field className="md:col-span-2">
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                name="description"
                rows={5}
                defaultValue={
                  (state.values?.description as string | undefined) ??
                  publication?.description
                }
              />
              {error('description')}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Informations éditoriales</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field>
            <FieldLabel htmlFor="attribution">Attribution affichée</FieldLabel>
            <Input
              id="attribution"
              name="attribution"
              defaultValue={
                (state.values?.attribution as string | undefined) ??
                publication?.attribution ??
                ''
              }
            />
            {error('attribution')}
          </Field>
          <Field>
            <FieldLabel htmlFor="publisherId">Maison d’édition</FieldLabel>
            <select
              id="publisherId"
              name="publisherId"
              className={selectClass}
              defaultValue={
                (state.values?.publisherId as string | undefined) ??
                publication?.publisherId ??
                ''
              }
            >
              <option value="">Aucune</option>
              {publishers.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            {error('publisherId')}
          </Field>
          <Field>
            <FieldLabel htmlFor="authorIds">Auteurs</FieldLabel>
            <MultiSelect
              id="authorIds"
              name="authorIds"
              label="Auteurs"
              options={authors.map((x) => ({ id: x.id, label: x.displayName }))}
              value={authorIds}
              onChange={(ids) => {
                setAuthorIds(ids);
                setDirty(true);
              }}
            />
            {error('authorIds')}
          </Field>
          <Field>
            <FieldLabel htmlFor="categoryIds">Catégories</FieldLabel>
            <MultiSelect
              id="categoryIds"
              name="categoryIds"
              label="Catégories"
              options={categories.map((x) => ({ id: x.id, label: x.name }))}
              value={categoryIds}
              onChange={(ids) => {
                setCategoryIds(ids);
                setDirty(true);
              }}
            />
            {error('categoryIds')}
          </Field>
          <Field>
            <FieldLabel>Date de première publication</FieldLabel>
            <p className="text-sm text-muted-foreground">
              {publication?.publishedAt
                ? new Intl.DateTimeFormat('fr-DZ', {
                    dateStyle: 'long',
                  }).format(publication.publishedAt)
                : 'Définie lors de la première publication.'}
            </p>
          </Field>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Couverture</CardTitle>
        </CardHeader>
        <CardContent>
          <Field>
            <FieldLabel htmlFor="coverImage">
              Référence de couverture
            </FieldLabel>
            <Input
              id="coverImage"
              name="coverImage"
              type="text"
              placeholder="/couvertures/exemple.webp ou HTTPS"
              value={cover}
              onChange={(e) => setCover(e.target.value)}
            />
            <FieldDescription>
              URL HTTPS d’une couverture existante. Aucun transfert de fichier
              n’est disponible à cette étape.
            </FieldDescription>
            {error('coverImage')}
          </Field>
          <MediaUpload kind="cover" name="coverAssetId" onUrl={setCover} />
          <MediaUpload kind="document" name="documentAssetId" />
          <MediaUpload kind="preview" name="previewAssetId" />
          {cover && isTrustedCover(cover) && (
            <Image
              unoptimized
              width={112}
              height={160}
              src={cover}
              alt="Aperçu de la couverture"
              className="mt-4 h-40 w-28 object-cover"
            />
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Informations commerciales</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="accessClass">Accès</FieldLabel>
            <select
              id="accessClass"
              name="accessClass"
              className={selectClass}
              value={access}
              onChange={(e) => setAccess(e.target.value as 'FREE' | 'PAID')}
            >
              <option value="FREE">Gratuit</option>
              <option value="PAID">Payant</option>
            </select>
          </Field>
          <Field>
            <FieldLabel htmlFor="priceDzd">Prix (DZD)</FieldLabel>
            <Input
              id="priceDzd"
              name="priceDzd"
              type="number"
              min={access === 'PAID' ? 0.01 : 0}
              step="0.01"
              value={access === 'FREE' ? '0' : paidPrice}
              onChange={(e) => setPaidPrice(e.target.value)}
              readOnly={access === 'FREE'}
            />
            {error('priceDzd')}
          </Field>
          <input type="hidden" name="currency" value="DZD" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Informations de publication</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Statut :{' '}
          {
            (
              {
                DRAFT: 'Brouillon',
                IN_REVIEW: 'En révision',
                PUBLISHED: 'Publiée',
                ARCHIVED: 'Archivée',
              } as const
            )[publication?.status ?? 'DRAFT']
          }{' '}
          · Création :{' '}
          {publication?.createdAt.toLocaleDateString('fr-DZ') ??
            'À enregistrer'}{' '}
          · Modification :{' '}
          {publication?.updatedAt.toLocaleDateString('fr-DZ') ??
            'À enregistrer'}
        </CardContent>
      </Card>
      <Separator />
      {!state.ok && state.message && <FieldError>{state.message}</FieldError>}
      <div className="flex flex-wrap gap-3">
        <Submit editing={!!publication} />
        <Button asChild variant="outline">
          <Link href="/administration/publications">Annuler</Link>
        </Button>
        {publication && (
          <Button asChild variant="secondary">
            <Link
              href={`/administration/publications/${publication.id}/apercu`}
            >
              Aperçu privé
            </Link>
          </Button>
        )}
      </div>
    </form>
  );
}
