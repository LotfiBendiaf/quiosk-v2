'use client';
import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { mutateReference } from './actions';
import { slugify } from '@/lib/slug';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldError,
} from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

type Item = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  updatedAt: Date;
};
function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button disabled={pending}>
      {pending && <Spinner />}
      {label}
    </Button>
  );
}
function ReferenceEditorContent({
  kind,
  item,
  onSuccess,
}: {
  onSuccess: () => void;
  kind: 'category' | 'publisher';
  item?: Item;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(mutateReference, {
    ok: false,
    message: '',
  });
  const [name, setName] = useState(item?.name ?? '');
  const [slug, setSlug] = useState(item?.slug ?? '');
  const [manual, setManual] = useState(!!item);
  const [description, setDescription] = useState(item?.description ?? '');
  const router = useRouter();
  useEffect(() => {
    if (!state.message) return;
    if (state.ok) {
      toast.success(state.message);
      queueMicrotask(onSuccess);
      router.refresh();
    } else toast.error(state.message);
  }, [state, router, onSuccess]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant={item ? 'outline' : 'default'}
          size={item ? 'sm' : 'default'}
        >
          {item
            ? 'Modifier'
            : `Ajouter ${kind === 'category' ? 'une catégorie' : 'une maison d’édition'}`}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {item ? 'Modifier' : 'Créer'}{' '}
            {kind === 'category' ? 'une catégorie' : 'une maison d’édition'}
          </DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-5">
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="operation" value="save" />
          {item && (
            <>
              <input type="hidden" name="id" value={item.id} />
              <input
                type="hidden"
                name="version"
                value={new Date(item.updatedAt).toISOString()}
              />
            </>
          )}
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`name-${item?.id ?? kind}`}>Nom</FieldLabel>
              <Input
                id={`name-${item?.id ?? kind}`}
                name="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!manual) setSlug(slugify(e.target.value));
                }}
                required
              />
              <FieldError
                errors={
                  !state.ok && open
                    ? state.errors?.name?.map((message) => ({ message }))
                    : undefined
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor={`slug-${item?.id ?? kind}`}>Slug</FieldLabel>
              <Input
                id={`slug-${item?.id ?? kind}`}
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setManual(true);
                }}
                required
              />
              <FieldError
                errors={
                  !state.ok && open
                    ? state.errors?.slug?.map((message) => ({ message }))
                    : undefined
                }
              />
            </Field>
            {kind === 'publisher' && (
              <Field>
                <FieldLabel htmlFor={`description-${item?.id ?? kind}`}>
                  Description
                </FieldLabel>
                <Textarea
                  id={`description-${item?.id ?? kind}`}
                  name="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </Field>
            )}
          </FieldGroup>
          {!state.ok && state.message && (
            <p role="alert" className="text-sm text-destructive">
              {state.message}
            </p>
          )}
          <Submit label="Enregistrer" />
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function ReferenceEditor({
  kind,
  item,
}: {
  kind: 'category' | 'publisher';
  item?: Item;
}) {
  const [revision, setRevision] = useState(0);
  return (
    <ReferenceEditorContent
      key={revision}
      kind={kind}
      item={item}
      onSuccess={() => setRevision((n) => n + 1)}
    />
  );
}

export function ReferenceDelete({
  kind,
  item,
}: {
  kind: 'category' | 'publisher';
  item: Item;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(mutateReference, {
    ok: false,
    message: '',
  });
  const router = useRouter();
  useEffect(() => {
    if (!state.message) return;
    if (state.ok) {
      toast.success(state.message);
      queueMicrotask(() => setOpen(false));
      router.refresh();
    } else toast.error(state.message);
  }, [state, router]);
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) setOpen(next);
      }}
    >
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="sm">
          Supprimer
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Supprimer « {item.name} » ?</AlertDialogTitle>
          <AlertDialogDescription>
            Cette action est définitive. Elle sera refusée si une publication
            utilise cet élément.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form action={action}>
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="operation" value="delete" />
          <input type="hidden" name="id" value={item.id} />
          <input
            type="hidden"
            name="version"
            value={new Date(item.updatedAt).toISOString()}
          />
          <input type="hidden" name="name" value={item.name} />
          <input type="hidden" name="slug" value={item.slug} />
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={pending}>
              Annuler
            </AlertDialogCancel>
            <DeleteButton />
          </AlertDialogFooter>
        </form>
        {!state.ok && state.message && (
          <p role="alert" className="text-sm text-destructive">
            {state.message}
          </p>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DeleteButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="bg-destructive text-destructive-foreground"
    >
      {pending && <Spinner />}{' '}
      {pending ? 'Suppression en cours…' : 'Confirmer la suppression'}
    </Button>
  );
}
