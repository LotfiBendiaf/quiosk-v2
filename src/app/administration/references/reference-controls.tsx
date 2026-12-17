'use client';
import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { mutateReference } from './actions';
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
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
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
export function ReferenceEditor({
  kind,
  item,
}: {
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
                errors={state.errors?.name?.map((message) => ({ message }))}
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
                errors={state.errors?.slug?.map((message) => ({ message }))}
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
                  defaultValue={item?.description ?? ''}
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
export function ReferenceDelete({
  kind,
  item,
}: {
  kind: 'category' | 'publisher';
  item: Item;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(mutateReference, {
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
    <AlertDialog open={open} onOpenChange={setOpen}>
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
            <AlertDialogCancel type="button">Annuler</AlertDialogCancel>
            <AlertDialogAction
              type="submit"
              className="bg-destructive text-destructive-foreground"
            >
              Confirmer la suppression
            </AlertDialogAction>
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
