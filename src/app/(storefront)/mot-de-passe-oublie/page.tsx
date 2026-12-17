'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { createAuthClient } from 'better-auth/react';
export default function Page() {
  const [message, setMessage] = useState('');
  return (
    <main className="mx-auto max-w-xl px-6 py-20">
      <h1 className="font-serif text-5xl">Mot de passe oublié</h1>
      <p className="mt-5 text-rose">
        Nous vous enverrons un lien si cette adresse est associée à un compte.
      </p>
      <form
        className="mt-8 space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const email = String(new FormData(e.currentTarget).get('email'));
          await createAuthClient().requestPasswordReset({
            email,
            redirectTo: '/reinitialiser-mot-de-passe',
          });
          setMessage(
            'Si un compte existe, un courriel vous sera envoyé lorsque ce service est disponible.',
          );
        }}
      >
        <label className="block">
          Adresse e-mail
          <Input
            name="email"
            type="email"
            required
            className="mt-2 w-full border-wine bg-burgundy"
          />
        </label>
        <Button className="rounded-full bg-champagne px-6 py-3 text-ink">
          Demander un lien
        </Button>
      </form>
      {message && (
        <p role="status" className="mt-5">
          {message}
        </p>
      )}
    </main>
  );
}
