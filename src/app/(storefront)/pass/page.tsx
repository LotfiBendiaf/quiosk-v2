import Link from 'next/link';
import { Container, Eyebrow } from '@/components/shared/design';
import { Button } from '@/components/ui/button';
import { createOrder } from '../commande/actions';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
export const metadata = { title: 'Le Pass' };
export default async function Page() {
  const user = await getCurrentUser();
  const [active, pending] = user
    ? await Promise.all([
        getDb().passSubscription.findFirst({
          where: { userId: user.id, expiresAt: { gt: new Date() } },
          include: { _count: { select: { readings: true } } },
          orderBy: { expiresAt: 'desc' },
        }),
        getDb().purchaseOrder.findMany({
          where: { userId: user.id, status: 'PENDING', plan: { not: null } },
          orderBy: { createdAt: 'desc' },
          take: 2,
        }),
      ])
    : [null, []];
  const plans = [
    {
      name: 'Découverte',
      code: 'DECOUVERTE',
      price: '1 500 DA',
      benefits: ['20 lectures par mois.', 'Presse offerte incluse.'],
      variant: 'secondary' as const,
    },
    {
      name: 'Illimité',
      code: 'ILLIMITE',
      price: '3 500 DA',
      benefits: [
        'Lecture illimitée du catalogue partenaire.',
        'Presse offerte incluse.',
      ],
      variant: 'editorial' as const,
    },
  ];
  return (
    <Container className="py-8 pb-16">
      <Eyebrow>Abonnement</Eyebrow>
      <h1 className="mt-2 font-serif text-[clamp(2.8rem,5vw,3.75rem)]">
        Le Pass
      </h1>
      <p className="mb-6 font-serif text-2xl italic text-champagne">
        Lisez sans compter.
      </p>
      <div className="grid gap-[18px] lg:grid-cols-3">
        {plans.map((p) => (
          <article
            key={p.code}
            className={`flex flex-col rounded-[20px] border bg-burgundy p-6 ${p.code === 'ILLIMITE' ? 'border-copper' : 'border-wine'}`}
          >
            <Eyebrow>{p.name}</Eyebrow>
            <p className="mt-4 font-serif text-[38px] font-semibold text-champagne">
              {p.price}
              <span className="ml-1 font-sans text-sm font-normal text-rose">
                / mois
              </span>
            </p>
            <ul className="my-6 flex-1 space-y-3 text-sm">
              {p.benefits.map((b) => (
                <li key={b} className="border-t border-wine pt-3">
                  {b}
                </li>
              ))}
            </ul>
            {active?.plan === p.code ? (
              <p className="text-sm text-champagne">
                Actif jusqu’au {active.expiresAt.toLocaleDateString('fr-DZ')}
                {p.code === 'DECOUVERTE'
                  ? ` · ${Math.max(0, 20 - active._count.readings)} lectures restantes`
                  : ''}
              </p>
            ) : pending.find((o) => o.plan === p.code) ? (
              <Link
                className="text-sm text-champagne underline"
                href={`/commande/${pending.find((o) => o.plan === p.code)!.id}`}
              >
                Commande en attente · Voir les instructions
              </Link>
            ) : (
              <form action={createOrder}>
                <input type="hidden" name="plan" value={p.code} />
                <Button variant={p.variant}>Choisir {p.name}</Button>
              </form>
            )}
          </article>
        ))}
        <article className="rounded-[20px] border border-wine bg-burgundy p-6">
          <Eyebrow>Gratuit</Eyebrow>
          <p className="mt-4 font-serif text-[38px] font-semibold text-champagne">
            0 DA
          </p>
          <ul className="my-6 space-y-3 text-sm">
            <li className="border-t border-wine pt-3">Presse du Kiosque.</li>
            <li className="border-t border-wine pt-3">Extraits gratuits.</li>
            <li className="border-t border-wine pt-3">
              Achat à l’unité au Comptoir.
            </li>
          </ul>
          <Link className="text-sm text-champagne underline" href="/kiosque">
            Ouvrir le Kiosque
          </Link>
        </article>
      </div>
      <p className="mt-6 text-sm text-rose">
        La souscription devient active après vérification et confirmation du
        paiement.
      </p>
    </Container>
  );
}
