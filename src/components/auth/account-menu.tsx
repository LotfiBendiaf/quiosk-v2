'use client';
import Link from 'next/link';
import { createAuthClient } from 'better-auth/react';
import { useRouter } from 'next/navigation';
const client = createAuthClient();
export function AccountMenu() {
  const { data } = client.useSession();
  const router = useRouter();
  if (!data)
    return (
      <div className="flex gap-3 text-sm">
        <Link href="/connexion" className="text-champagne">
          Connexion
        </Link>
        <Link href="/inscription" className="hidden sm:inline">
          Inscription
        </Link>
      </div>
    );
  return (
    <details className="relative">
      <summary className="cursor-pointer text-sm text-champagne">
        {data.user.name?.slice(0, 2).toUpperCase() || 'Mon compte'}
      </summary>
      <div className="absolute right-0 top-8 z-50 flex w-40 flex-col gap-3 border border-wine bg-burgundy p-4 text-sm">
        <Link href="/salon">Mon Salon</Link>
        <Link href="/compte">Mon compte</Link>
        <button
          onClick={async () => {
            await client.signOut();
            router.push('/');
            router.refresh();
          }}
          className="text-left"
        >
          Déconnexion
        </button>
      </div>
    </details>
  );
}
