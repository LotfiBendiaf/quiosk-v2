'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { createAuthClient } from 'better-auth/react';
export default function Page() {
  const [message, setMessage] = useState('');
  return (
    <main className="mx-auto max-w-xl px-6 py-20">
      <h1 className="font-serif text-5xl">Nouveau mot de passe</h1>
      <form
        className="mt-8 space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          const token = new URLSearchParams(location.search).get('token');
          if (!token) {
            setMessage('Lien invalide ou expiré.');
            return;
          }
          const password = String(
            new FormData(e.currentTarget).get('password'),
          );
          const result = await createAuthClient().resetPassword({
            newPassword: password,
            token,
          });
          setMessage(
            result.error
              ? 'Réinitialisation impossible. Demandez un nouveau lien.'
              : 'Mot de passe modifié. Vous pouvez vous connecter.',
          );
        }}
      >
        <label className="block">
          Nouveau mot de passe
          <Input
            name="password"
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            className="mt-2 w-full border-wine bg-burgundy"
          />
        </label>
        <Button className="rounded-full bg-champagne px-6 py-3 text-ink">
          Enregistrer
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
