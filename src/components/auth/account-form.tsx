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
    let result;
    try {
      result =
        mode === 'login'
          ? await client.signIn.email({ email, password })
          : await client.signUp.email({
              name: String(data.get('name')).trim(),
              email,
              password,
            });
    } catch {
      setError(
        'Le service est momentanément indisponible. Réessayez dans un instant.',
      );
      setPending(false);
      return;
    }
    setPending(false);
    if (result.error) {
      setError(
        mode === 'login'
          ? 'Connexion impossible. Vérifiez vos informations ou votre adresse e-mail.'
          : 'Inscription impossible. Vérifiez vos informations et réessayez.',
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
    <form onSubmit={submit} className="mt-8 space-y-5">
      {mode === 'register' && (
        <Field>
          <FieldLabel className="text-sm font-medium text-ivory" htmlFor="name">
            Votre nom
          </FieldLabel>
          <Input
            id="name"
            name="name"
            required
            minLength={2}
            autoComplete="name"
            placeholder="Comment vous appeler ?"
            className="h-12 w-full border-wine bg-ink/40 px-4 text-ivory placeholder:text-rose/60"
          />
        </Field>
      )}
      <Field>
        <FieldLabel className="text-sm font-medium text-ivory" htmlFor="email">
          Adresse e-mail
        </FieldLabel>
        <Input
          id="email"
          name="email"
          required
          type="email"
          autoComplete="email"
          placeholder="vous@exemple.com"
          className="h-12 w-full border-wine bg-ink/40 px-4 text-ivory placeholder:text-rose/60"
        />
      </Field>
      <Field>
        <FieldLabel
          className="text-sm font-medium text-ivory"
          htmlFor="password"
        >
          Mot de passe
        </FieldLabel>
        <div className="relative">
          <Input
            id="password"
            name="password"
            required
            minLength={mode === 'register' ? 12 : 1}
            type={visible ? 'text' : 'password'}
            autoComplete={
              mode === 'register' ? 'new-password' : 'current-password'
            }
            className="h-12 w-full border-wine bg-ink/40 px-4 pr-24 text-ivory"
          />
          <Button
            type="button"
            onClick={() => setVisible(!visible)}
            variant="ghost"
            aria-label={
              visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'
            }
            aria-pressed={visible}
            className="absolute inset-y-1 right-1 h-auto px-3 text-xs text-champagne hover:text-ivory"
          >
            {visible ? 'Masquer' : 'Afficher'}
          </Button>
        </div>
        {mode === 'register' && (
          <p className="text-xs text-rose">12 caractères minimum.</p>
        )}
      </Field>
      {mode === 'login' && (
        <p className="text-right text-sm">
          <Link
            href="/mot-de-passe-oublie"
            className="text-champagne underline underline-offset-4 hover:text-ivory"
          >
            Mot de passe oublié ?
          </Link>
        </p>
      )}
      {error && <FieldError>{error}</FieldError>}
      <Button
        type="submit"
        disabled={pending}
        className="mt-2 h-12 w-full rounded-full bg-champagne px-6 font-semibold text-ink hover:bg-ivory disabled:opacity-50"
      >
        {pending
          ? 'Veuillez patienter…'
          : mode === 'login'
            ? 'Se connecter'
            : 'Créer mon compte'}
      </Button>
      <p className="border-t border-wine pt-6 text-center text-sm text-rose">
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
