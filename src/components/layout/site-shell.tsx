'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search } from 'lucide-react';
import { AccountMenu } from '@/components/auth/account-menu';
import { BrandLogo, Container } from '@/components/shared/design';
import { navigation } from '@/config/navigation';
export function Header({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();
  const items = isAdmin
    ? [...navigation, { label: 'Le pouls', href: '/administration/pouls' }]
    : navigation;
  return (
    <header className="sticky top-0 z-40 border-b border-wine bg-ink/95 backdrop-blur-[12px]">
      <Container className="flex min-h-16 items-center justify-between gap-5">
        <BrandLogo />
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-1 lg:flex"
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[.08em] transition-colors hover:bg-white/10 hover:text-champagne ${pathname === item.href ? 'bg-white/10 text-champagne' : 'text-ivory'}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/recherche" aria-label="Rechercher" title="Rechercher">
            <Search className="size-5" />
          </Link>
          <AccountMenu />
          <details className="group relative lg:hidden">
            <summary className="cursor-pointer rounded-full border border-wine px-4 py-2 text-sm marker:content-none">
              Menu
            </summary>
            <nav
              aria-label="Navigation mobile"
              className="absolute right-0 top-12 flex w-64 flex-col border border-wine bg-burgundy p-3 shadow-xl"
            >
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={pathname === item.href ? 'page' : undefined}
                  className={`px-3 py-3 text-sm hover:bg-wine ${pathname === item.href ? 'text-champagne' : 'text-ivory'}`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </Container>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="mt-auto border-t border-wine py-14">
      <Container className="grid gap-10 text-sm text-rose sm:grid-cols-3">
        <div>
          <BrandLogo />
          <p className="mt-4">Une maison pour la lecture.</p>
          <p className="mt-4">© 2026 Quiosk.</p>
        </div>
        <div>
          <h2 className="mb-4 text-xs uppercase tracking-widest text-champagne">
            Explorer
          </h2>
          <div className="flex flex-col gap-3">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-ivory"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/recherche">Rechercher</Link>
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-xs uppercase tracking-widest text-champagne">
            Informations
          </h2>
          <p>
            Aide, contact, mentions légales et confidentialité : pages en
            préparation.
          </p>
          <p className="mt-4">
            Les commandes sont activées après vérification du paiement.
          </p>
        </div>
      </Container>
    </footer>
  );
}
