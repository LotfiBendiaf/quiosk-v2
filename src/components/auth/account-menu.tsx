'use client';
import Link from 'next/link';
import { createAuthClient } from 'better-auth/react';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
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
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-md px-2 py-1 text-sm text-champagne focus-visible:outline-2 focus-visible:outline-ring"
        aria-label="Menu du compte"
      >
        {data.user.name?.slice(0, 2).toUpperCase() || 'Compte'}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href="/salon">Mon Salon</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/compte">Mon compte</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={async () => {
            await client.signOut();
            router.push('/');
            router.refresh();
          }}
        >
          Déconnexion
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
