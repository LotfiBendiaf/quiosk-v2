'use client';
import { useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import { toast } from 'sonner';
import { updateEditionStatus } from './actions';
import { allowedTransitions } from '@/server/editorial-policy';
import { Button } from '@/components/ui/button';
import type { PublicationStatus } from '@/generated/prisma/client';
const labels = {
  DRAFT: 'Brouillon',
  IN_REVIEW: 'En révision',
  PUBLISHED: 'Publié',
  ARCHIVED: 'Archivé',
};
function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending} size="sm">
      Changer le statut
    </Button>
  );
}
export function EditionStatusForm({
  id,
  status,
  version,
}: {
  id: string;
  status: PublicationStatus;
  version: string;
}) {
  const [state, action] = useActionState(updateEditionStatus, {
    ok: false,
    message: '',
  });
  useEffect(() => {
    if (state.message) {
      if (state.ok) toast.success(state.message);
      else toast.error(state.message);
    }
  }, [state]);
  return (
    <form action={action} className="flex gap-3">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="version" value={version} />
      <select
        name="status"
        aria-label="Nouveau statut"
        className="rounded-md border bg-background px-3"
      >
        {allowedTransitions[status].map((s) => (
          <option key={s} value={s}>
            {labels[s]}
          </option>
        ))}
      </select>
      <Submit />
      {state.message && !state.ok && <span role="alert">{state.message}</span>}
    </form>
  );
}
