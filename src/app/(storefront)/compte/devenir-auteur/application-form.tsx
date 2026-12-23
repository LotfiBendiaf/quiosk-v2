'use client';
import { useActionState } from 'react';
import { applyAsAuthor, type ApplicationResult } from './actions';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
const initial: ApplicationResult = { ok: false, message: '' };
export function ApplicationForm({
  defaults,
}: {
  defaults?: { displayName: string; biography: string; image: string };
}) {
  const [state, action, pending] = useActionState(applyAsAuthor, initial);
  return (
    <form action={action} className="mt-8 max-w-xl space-y-5">
      <Field>
        <FieldLabel htmlFor="displayName">Nom public d’auteur</FieldLabel>
        <Input
          id="displayName"
          name="displayName"
          minLength={2}
          maxLength={100}
          required
          defaultValue={state.values?.displayName ?? defaults?.displayName}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="biography">Biographie</FieldLabel>
        <Textarea
          id="biography"
          name="biography"
          minLength={30}
          maxLength={5000}
          required
          defaultValue={state.values?.biography ?? defaults?.biography}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="image">
          URL HTTPS de l’image de profil (facultatif)
        </FieldLabel>
        <Input
          id="image"
          name="image"
          type="url"
          defaultValue={state.values?.image ?? defaults?.image}
        />
      </Field>
      <p className="text-sm text-muted-foreground">
        La candidature est examinée par l’équipe Quiosk. Elle ne donne pas accès
        à la publication avant approbation.
      </p>
      {state.message && <p role="status">{state.message}</p>}
      <Button disabled={pending} type="submit">
        {pending && <Spinner />} Envoyer la candidature
      </Button>
    </form>
  );
}
