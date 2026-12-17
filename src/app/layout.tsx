import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { Header, Footer } from '@/components/layout/site-shell';
import { Toaster } from '@/components/ui/sonner';
import './globals.css';
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-cormorant',
  display: 'swap',
});
export const metadata: Metadata = {
  title: {
    default: 'Quiosk — La lecture a sa maison',
    template: '%s | Quiosk',
  },
  description:
    'Presse, livres et magazines dans un salon de lecture contemporain.',
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${cormorant.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-ivory focus:p-3 focus:text-ink"
        >
          Aller au contenu
        </a>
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
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
