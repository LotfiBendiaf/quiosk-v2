'use client';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div role="alert" className="mx-auto max-w-3xl px-5 py-24">
      <h1 className="font-serif text-5xl">Une page s’est refermée.</h1>
      <p className="mt-4 text-rose">
        Une erreur est survenue. Vous pouvez réessayer.
      </p>
      <Button
        onClick={reset}
        className="mt-8 rounded-full bg-champagne px-5 py-3 text-ink"
      >
        Réessayer
      </Button>
    </div>
  );
}
