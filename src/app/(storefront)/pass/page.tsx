import {
  Container,
  EditorialHeading,
  Eyebrow,
} from '@/components/shared/design';
import { formatCurrency, plans } from '@/data/catalog';
export const metadata = {
  title: 'Le Pass',
  description: 'Découvrez les formules envisagées pour Quiosk Pass.',
};
export default function Page() {
  return (
    <Container className="py-16 sm:py-24">
      <Eyebrow>Une nouvelle façon de lire · Offre en préparation</Eyebrow>
      <EditorialHeading className="mt-6 max-w-4xl">
        Le Pass, <em className="text-champagne">à votre mesure.</em>
      </EditorialHeading>
      <p className="mt-7 max-w-2xl text-lg text-rose">
        Trois niveaux d’accès imaginés pour accompagner chaque envie de lecture.
        Les tarifs, quotas et avantages restent à confirmer.
      </p>
      <div className="mt-16 grid gap-6 lg:grid-cols-3">
        {plans.map((plan) => (
          <article
            key={plan.id}
            className="border-t border-copper bg-burgundy p-8"
          >
            <p className="text-xs uppercase tracking-[.25em] text-champagne">
              Formule envisagée
            </p>
            <h2 className="mt-4 font-serif text-4xl">{plan.name}</h2>
            <p className="mt-5 font-serif text-3xl text-champagne">
              {plan.priceMinor
                ? `${formatCurrency(plan.priceMinor)} / mois`
                : 'Sans abonnement'}
            </p>
            <p className="mt-2 text-xs text-rose">
              {plan.priceMinor
                ? 'Prix indicatif · non contractuel'
                : 'Accès prévu · non actif'}
            </p>
            <ul className="mt-8 space-y-4 border-t border-wine pt-7 text-sm">
              {plan.benefits.map((b) => (
                <li key={b}>— {b}</li>
              ))}
            </ul>
            <p className="mt-10 border border-wine px-4 py-3 text-center text-sm text-rose">
              Souscription prochainement disponible
            </p>
          </article>
        ))}
      </div>
      <section className="mt-20 max-w-3xl">
        <h2 className="font-serif text-4xl">Questions fréquentes</h2>
        <h3 className="mt-7 font-medium">Puis-je déjà souscrire ?</h3>
        <p className="mt-2 text-rose">
          Non. Les modalités du Pass et le catalogue éligible doivent encore
          être confirmés.
        </p>
      </section>
    </Container>
  );
}
