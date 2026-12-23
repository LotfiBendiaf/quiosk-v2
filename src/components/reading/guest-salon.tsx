'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  clearGuestProgress,
  readGuestProgress,
  type GuestProgress,
} from './guest-progress';
import {
  describeGuestProgress,
  synchronizeGuestProgress,
} from '@/app/(storefront)/salon/guest-actions';
type Item = GuestProgress & { title: string };
export function GuestSalon({
  authenticated = false,
  compact = false,
}: {
  authenticated?: boolean;
  compact?: boolean;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [hasLocalReadings, setHasLocalReadings] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    const load = () => {
      const local = readGuestProgress();
      setHasLocalReadings(local.some((p) => !p.preview));
      void describeGuestProgress(local).then((value) => {
        if (active) setItems(value);
      });
    };
    load();
    window.addEventListener('quiosk:reading-updated', load);
    return () => {
      active = false;
      window.removeEventListener('quiosk:reading-updated', load);
    };
  }, []);
  const visible = compact ? items.slice(0, 2) : items;
  if (compact && !visible.length)
    return (
      <p className="text-sm text-rose">
        Vos lectures récentes apparaîtront ici.{' '}
        <Link href="/salon" className="underline">
          Découvrir Mon Salon
        </Link>
      </p>
    );
  return (
    <div className="space-y-4">
      {!compact && <h2 className="font-serif text-2xl">Lectures récentes</h2>}
      {visible.map((p) => {
        const href = `/lire/${p.publicationId}?${new URLSearchParams({ ...(p.issueId ? { issue: p.issueId } : {}), ...(p.preview ? { preview: '1' } : {}) })}`;
        return (
          <div
            key={`${p.publicationId}:${p.issueId}:${p.preview}`}
            className="border-t border-wine py-3"
          >
            <p className="font-serif text-lg">
              {p.title}
              {p.preview ? ' · aperçu' : ''}
            </p>
            <p className="text-sm text-rose">
              Page {p.page} sur {p.totalPages} ·{' '}
              {new Date(p.lastRead).toLocaleDateString('fr-DZ')}
            </p>
            <div
              role="progressbar"
              aria-label={`Progression de ${p.title}`}
              aria-valuenow={p.page}
              aria-valuemin={0}
              aria-valuemax={p.totalPages}
              className="my-2 h-1.5 rounded-full bg-wine"
            >
              <div
                className="h-full rounded-full bg-[image:var(--progress-gradient)]"
                style={{ width: `${(p.page / p.totalPages) * 100}%` }}
              />
            </div>
            <Link href={href} className="text-champagne underline">
              Reprendre ma lecture
            </Link>
            {!compact && (
              <p className="mt-2 text-sm">
                Marque-pages locaux :{' '}
                {p.bookmarks.length
                  ? p.bookmarks.map((b) => (
                      <Link
                        key={b}
                        className="mr-3 underline"
                        href={`${href}#page=${b}`}
                      >
                        Page {b}
                      </Link>
                    ))
                  : 'aucun'}
              </p>
            )}
          </div>
        );
      })}
      {!authenticated && !compact && (
        <p className="text-sm text-rose">
          Créez votre compte pour retrouver vos lectures sur tous vos appareils.{' '}
          <Link href="/inscription" className="underline">
            Créer un compte
          </Link>
        </p>
      )}
      {authenticated && hasLocalReadings && !compact && (
        <button
          className="text-champagne underline"
          onClick={async () => {
            const result = await synchronizeGuestProgress(readGuestProgress());
            if (result.imported) {
              clearGuestProgress(result.synchronized);
              setMessage(`${result.imported} lecture(s) synchronisée(s).`);
            } else setMessage('Aucune lecture éligible à synchroniser.');
          }}
        >
          Synchroniser mes lectures locales
        </button>
      )}
      {message && <p role="status">{message}</p>}
    </div>
  );
}
