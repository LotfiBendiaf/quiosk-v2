'use client';
import { MediaUpload } from '@/components/media-upload';
import { PublicationCover } from '@/components/shared/design';
import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { toast } from 'sonner';
import { saveEdition } from './actions';
import { slugify } from '@/lib/slug';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import type { PublicationIssue } from '@/generated/prisma/client';
function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending}>
      {pending && <Spinner />} Enregistrer le numéro
    </Button>
  );
}
export function EditionForm({
  issue,
  parents,
}: {
  issue?: PublicationIssue;
  parents: { id: string; title: string; type: string }[];
}) {
  const [state, action] = useActionState(saveEdition, {
    ok: false,
    message: '',
  });
  const [number, setNumber] = useState(issue?.issueNumber ?? '');
  const [slug, setSlug] = useState(issue?.slug ?? '');
  const [manual, setManual] = useState(Boolean(issue));
  const [access, setAccess] = useState(issue?.accessClass ?? 'FREE');
  const [price, setPrice] = useState(
    issue?.priceMinor ? String(issue.priceMinor / 100) : '0',
  );
  const [cover, setCover] = useState(issue?.coverImage ?? '');
  useEffect(() => {
    if (state.message) {
      if (state.ok) toast.success(state.message);
      else toast.error(state.message);
    }
  }, [state]);
  const value = (name: string, fallback: string) =>
    state.values?.[name] ?? fallback;
  return (
    <Card>
      <CardContent className="pt-6">
        <form action={action} className="space-y-8">
          {issue && (
            <>
              <input type="hidden" name="id" value={issue.id} />
              <input
                type="hidden"
                name="version"
                value={issue.updatedAt.toISOString()}
              />
            </>
          )}
          <FieldGroup>
            <h2 className="font-serif text-2xl">Publication parente</h2>
            <Field>
              <FieldLabel htmlFor="publicationId">
                Magazine ou titre de presse
              </FieldLabel>
              <select
                id="publicationId"
                name="publicationId"
                required
                defaultValue={value(
                  'publicationId',
                  issue?.publicationId ?? '',
                )}
                className="h-10 w-full rounded-md border bg-background px-3"
              >
                <option value="">Choisir une publication</option>
                {parents.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} · {p.type === 'PRESS' ? 'Presse' : 'Magazine'}
                  </option>
                ))}
              </select>
            </Field>
          </FieldGroup>
          <FieldGroup>
            <h2 className="font-serif text-2xl">Informations du numéro</h2>
            <Field>
              <FieldLabel htmlFor="issueNumber">Numéro</FieldLabel>
              <Input
                id="issueNumber"
                name="issueNumber"
                required
                value={number}
                onChange={(e) => {
                  setNumber(e.target.value);
                  if (!manual) setSlug(slugify(e.target.value));
                }}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="editionLabel">
                Libellé de l’édition
              </FieldLabel>
              <Input
                id="editionLabel"
                name="editionLabel"
                defaultValue={value('editionLabel', issue?.editionLabel ?? '')}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="slug">Slug</FieldLabel>
              <Input
                id="slug"
                name="slug"
                required
                value={slug}
                onChange={(e) => {
                  setManual(true);
                  setSlug(e.target.value);
                }}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="editionDate">Date de l’édition</FieldLabel>
              <Input
                id="editionDate"
                name="editionDate"
                type="date"
                required
                defaultValue={value(
                  'editionDate',
                  issue?.editionDate.toISOString().slice(0, 10) ?? '',
                )}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <Textarea
                id="description"
                name="description"
                defaultValue={value('description', issue?.description ?? '')}
              />
            </Field>
          </FieldGroup>
          <FieldGroup>
            <h2 className="font-serif text-2xl">Couverture</h2>
            <Field>
              <FieldLabel htmlFor="coverImage">
                Référence HTTPS ou interne (vide : couverture parente)
              </FieldLabel>
              <Input
                id="coverImage"
                name="coverImage"
                value={cover}
                onChange={(e) => setCover(e.target.value)}
              />
            </Field>
            <MediaUpload kind="cover" name="coverAssetId" onUrl={setCover} />
            <MediaUpload kind="document" name="documentAssetId" />
            <MediaUpload kind="preview" name="previewAssetId" />
            {cover && (
              <div className="w-24">
                <PublicationCover
                  title="Aperçu de la couverture"
                  image={cover}
                />
              </div>
            )}
          </FieldGroup>
          <FieldGroup>
            <h2 className="font-serif text-2xl">Informations commerciales</h2>
            <Field>
              <FieldLabel htmlFor="accessClass">Accès</FieldLabel>
              <select
                id="accessClass"
                name="accessClass"
                value={access}
                onChange={(e) => {
                  setAccess(e.target.value as 'FREE' | 'PAID');
                  if (e.target.value === 'FREE') setPrice('0');
                }}
                className="h-10 w-full rounded-md border bg-background px-3"
              >
                <option value="FREE">Gratuit</option>
                <option value="PAID">Payant</option>
              </select>
            </Field>
            <Field>
              <FieldLabel htmlFor="priceDzd">Prix en DZD</FieldLabel>
              <Input
                id="priceDzd"
                name="priceDzd"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                readOnly={access === 'FREE'}
              />
            </Field>
            <input type="hidden" name="currency" value="DZD" />
          </FieldGroup>
          {state.message && !state.ok && (
            <p role="alert" className="text-destructive">
              {state.message}
            </p>
          )}
          {Object.entries(state.errors ?? {}).map(([key, messages]) => (
            <p key={key} className="text-sm text-destructive">
              {key} : {messages.join(' ')}
            </p>
          ))}
          <Submit />
        </form>
      </CardContent>
    </Card>
  );
}
