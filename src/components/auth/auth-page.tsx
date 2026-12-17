import { AccountForm } from '@/components/auth/account-form';
import {
  Container,
  EditorialHeading,
  Eyebrow,
} from '@/components/shared/design';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const login = mode === 'login';
  return (
    <main className="overflow-hidden border-t border-wine/60">
      <Container className="grid min-h-[calc(100vh-8rem)] gap-12 py-12 lg:grid-cols-2 lg:items-center lg:gap-20 lg:py-20">
        <div className="max-w-xl">
          <Eyebrow>
            {login ? 'Votre espace de lecture' : 'Bienvenue chez Quiosk'}
          </Eyebrow>
          <EditorialHeading className="mt-6 text-[clamp(3.5rem,7vw,6.5rem)]">
            {login ? 'Retrouvez votre ' : 'Ouvrez votre '}
            <em className="text-champagne">Salon.</em>
          </EditorialHeading>
          <p className="mt-7 max-w-md text-base leading-relaxed text-rose sm:text-lg">
            {login
              ? 'Vos lectures, vos découvertes et vos favoris vous attendent. Reprenez là où votre curiosité vous a mené.'
              : 'Un espace à vous pour découvrir des publications, retrouver vos favoris et prolonger le plaisir de lire.'}
          </p>
          <div
            className="relative mt-12 hidden h-64 max-w-md overflow-hidden rounded-t-[10rem] border border-wine bg-burgundy/70 lg:block"
            aria-hidden="true"
          >
            <div className="absolute -bottom-32 left-1/2 size-96 -translate-x-1/2 rounded-full border border-copper/50" />
            <div className="absolute -bottom-24 left-1/2 size-72 -translate-x-1/2 rounded-full border border-copper/40" />
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 font-serif text-8xl italic text-champagne/70">
              Q
            </div>
          </div>
        </div>
        <section
          className="w-full max-w-xl rounded-3xl border border-wine bg-burgundy p-6 shadow-2xl shadow-ink/30 sm:p-10 lg:ml-auto"
          aria-labelledby="auth-title"
        >
          <p className="text-xs font-semibold uppercase tracking-[.25em] text-champagne">
            {login ? 'Bon retour parmi nous' : 'Un nouveau chapitre'}
          </p>
          <h2
            id="auth-title"
            className="mt-3 font-serif text-4xl text-ivory sm:text-5xl"
          >
            {login ? 'Se connecter' : 'Créer un compte'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-rose">
            {login
              ? 'Accédez à votre espace personnel.'
              : 'Quelques informations suffisent pour commencer.'}
          </p>
          <AccountForm mode={mode} />
        </section>
      </Container>
    </main>
  );
}
