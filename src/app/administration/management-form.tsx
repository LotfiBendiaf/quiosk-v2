'use client';
import { useActionState, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Spinner } from '@/components/ui/spinner';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  manageAccount,
  reviewAuthor,
  type ManagementResult,
} from './management-actions';
const initial: ManagementResult = { ok: false, message: '' };
export function ManagementForm({
  id,
  operation,
  label,
}: {
  id: string;
  operation: 'suspend' | 'restore' | 'approve' | 'reject';
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(
    async (previous: ManagementResult, form: FormData) => {
      const result = await (
        operation === 'approve' || operation === 'reject'
          ? reviewAuthor
          : manageAccount
      )(previous, form);
      if (result.ok) setOpen(false);
      return result;
    },
    initial,
  );
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) setOpen(next);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button
          variant={
            operation === 'suspend' || operation === 'reject'
              ? 'destructive'
              : 'default'
          }
        >
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{label}</AlertDialogTitle>
          <AlertDialogDescription>
            Confirmez cette décision. Elle sera enregistrée dans le journal
            d’audit.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="operation" value={operation} />
          <label className="block text-sm" htmlFor={`reason-${operation}`}>
            Motif {operation === 'approve' ? '(facultatif)' : '(obligatoire)'}
          </label>
          <Textarea
            id={`reason-${operation}`}
            name="reason"
            required={operation !== 'approve'}
            minLength={operation === 'approve' ? undefined : 10}
            maxLength={1000}
          />
          {state.message && !state.ok && (
            <p role="alert" className="text-destructive">
              {state.message}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={pending}>
              Annuler
            </AlertDialogCancel>
            <Button type="submit" disabled={pending}>
              {pending && <Spinner />}
              {label}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
