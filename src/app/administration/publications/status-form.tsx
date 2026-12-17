'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { toast } from 'sonner';
import { updatePublicationStatus } from './actions';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { allowedTransitions } from '@/server/editorial-policy';
import type { PublicationStatus } from '@/generated/prisma/client';
const labels: Record<PublicationStatus, string> = {
  DRAFT: 'Brouillon',
  IN_REVIEW: 'En révision',
  PUBLISHED: 'Publiée',
  ARCHIVED: 'Archivée',
};
function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button size="sm" disabled={pending}>
      {pending && <Spinner />} Enregistrer
    </Button>
  );
}
export function StatusForm({
  id,
  status,
  title,
}: {
  id: string;
  status: PublicationStatus;
  title: string;
}) {
  const [selected, setSelected] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const confirmed = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState(updatePublicationStatus, {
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
    <>
      <form
        ref={formRef}
        action={action}
        onSubmit={(event) => {
          if (selected === 'ARCHIVED' && !confirmed.current) {
            event.preventDefault();
            setConfirmOpen(true);
          }
          confirmed.current = false;
        }}
        className="flex items-center gap-2"
      >
        <input type="hidden" name="id" value={id} />
        <select
          name="status"
          aria-label={`Nouveau statut de ${title}`}
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        >
          <option value="" disabled>
            Choisir
          </option>
          {allowedTransitions[status].map((value) => (
            <option key={value} value={value}>
              {labels[value]}
            </option>
          ))}
        </select>
        <Submit />
        {!state.ok && state.message && (
          <span role="alert" className="text-sm text-destructive">
            {state.message}
          </span>
        )}
      </form>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Archiver cette publication ?</AlertDialogTitle>
            <AlertDialogDescription>
              Elle ne sera plus visible dans le catalogue public.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                confirmed.current = true;
                formRef.current?.requestSubmit();
              }}
            >
              Archiver
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
