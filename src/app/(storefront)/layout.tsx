import { Suspense } from 'react';
import { Header, Footer } from '@/components/layout/site-shell';
export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
        <Header />
      </Suspense>
      <main id="contenu" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
