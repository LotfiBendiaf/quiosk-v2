'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel, FieldError } from '@/components/ui/field';
import { toast } from 'sonner';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createAuthClient } from 'better-auth/react';
const client = createAuthClient();
export function AccountForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError('');
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email')).trim();
    const password = String(data.get('password'));
    const result =
      mode === 'login'
        ? await client.signIn.email({ email, password })
        : await client.signUp.email({
            name: String(data.get('name')).trim(),
            email,
            password,
          });
    setPending(false);
    if (result.error) {
      setError(
        'Connexion impossible. Vérifiez vos informations ou votre adresse e-mail.',
      );
      return;
    }
    if (mode === 'register') {
      router.push('/verification-email');
      return;
    }
    toast.success('Connexion réussie.');
    router.push('/salon');
    router.refresh();
  }
  return (
    <form onSubmit={submit} className="mt-10 space-y-6">
      {mode === 'register' && (
        <Field>
          <FieldLabel className="text-rose" htmlFor="name">
            Nom
            <Input
              id="name"
              name="name"
              required
              minLength={2}
              autoComplete="name"
              className="mt-2 w-full border-wine bg-burgundy text-ivory"
            />
          </FieldLabel>
        </Field>
      )}
      <Field>
        <FieldLabel className="text-rose" htmlFor="email">
          Adresse e-mail
          <Input
            id="email"
            name="email"
            required
            type="email"
            autoComplete="email"
            className="mt-2 w-full border-wine bg-burgundy text-ivory"
          />
        </FieldLabel>
      </Field>
      <Field>
        <FieldLabel className="text-rose" htmlFor="password">
          Mot de passe
          <Input
            id="password"
            name="password"
            required
            minLength={mode === 'register' ? 12 : 1}
            type={visible ? 'text' : 'password'}
            autoComplete={
              mode === 'register' ? 'new-password' : 'current-password'
            }
            className="mt-2 w-full border-wine bg-burgundy text-ivory"
          />
        </FieldLabel>
      </Field>
      <Button
        type="button"
        onClick={() => setVisible(!visible)}
        variant="link"
        className="text-sm text-champagne underline"
      >
        {visible ? 'Masquer' : 'Afficher'} le mot de passe
      </Button>
      {mode === 'login' && (
        <p className="text-sm">
          <Link
            href="/mot-de-passe-oublie"
            className="text-champagne underline"
          >
            Mot de passe oublié ?
          </Link>
        </p>
      )}
      {error && <FieldError role="alert">{error}</FieldError>}
      <Button
        type="submit"
        disabled={pending}
        className="block w-full rounded-full bg-champagne px-6 py-3 font-semibold text-ink disabled:opacity-50"
      >
        {pending
          ? 'Veuillez patienter…'
          : mode === 'login'
            ? 'Se connecter'
            : 'Créer mon compte'}
      </Button>
      <p className="text-center text-sm text-rose">
        {mode === 'login' ? (
          <>
            Pas encore de compte ?{' '}
            <Link className="text-champagne underline" href="/inscription">
              S’inscrire
            </Link>
          </>
        ) : (
          <>
            Déjà inscrit ?{' '}
            <Link className="text-champagne underline" href="/connexion">
              Se connecter
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
