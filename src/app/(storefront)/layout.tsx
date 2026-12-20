import { Suspense } from 'react';
export const instant = false;
import { getCurrentUser } from '@/server/authorization';
import { Header, Footer } from '@/components/layout/site-shell';
export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  return (
    <>
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            className="h-20 border-b border-wine bg-ink"
          />
        }
      >
        <Header isAdmin={user?.role === 'ADMIN' && user.emailVerified} />
      </Suspense>
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
