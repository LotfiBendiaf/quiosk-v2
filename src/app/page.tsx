import { ArrowUpRight } from 'lucide-react';
import {
  Container,
  EditorialHeading,
  Eyebrow,
  PrimaryButton,
  SecondaryButton,
  SectionHeading,
  PublicationCover,
} from '@/components/shared/design';
import { PressCard, PublicationCard } from '@/components/catalog/cards';
import { listPublications } from '@/server/catalog';
export const metadata = {
  title: 'Accueil',
  description: 'Quiosk, votre maison de lecture : presse, livres et magazines.',
};
export default async function Home() {
  const [{ items: press }, { items: catalog }] = await Promise.all([
    listPublications({}, 'presse'),
    listPublications({}, 'comptoir'),
  ]);
  return (
    <>
      <section className="overflow-hidden border-b border-wine py-16 sm:py-24">
        <Container>
          <div className="grid items-center gap-14 lg:grid-cols-[1.15fr_.85fr]">
            <div>
              <Eyebrow>Votre maison de lecture</Eyebrow>
              <EditorialHeading className="mt-7">
                Lisez le monde <em className="text-champagne">chaque matin.</em>{' '}
                Gardez les livres qui vous marquent.
              </EditorialHeading>
              <p className="mt-8 max-w-xl text-lg leading-relaxed text-rose">
                La presse est offerte. Livres et magazines s’achètent à l’unité.
                Votre salon de lecture vous attend, sur téléphone comme sur
                tablette.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <PrimaryButton href="/kiosque">
                  Ouvrir le kiosque <ArrowUpRight className="ml-2 size-4" />
                </PrimaryButton>
                <SecondaryButton href="/comptoir">
                  Entrer au Comptoir
                </SecondaryButton>
              </div>
              <p className="mt-5 text-xs text-rose">
                Catalogue de démonstration · Lecture et achat prochainement
                disponibles.
              </p>
            </div>
            {catalog.length >= 4 && (
              <div className="relative mx-auto flex w-full max-w-[560px] items-end justify-center gap-3 pt-8">
                <div className="w-[35%] -rotate-6 translate-y-4">
                  <PublicationCover
                    title={catalog[1].title}
                    image={catalog[1].image}
                  />
                </div>
                <div className="z-10 w-[46%] rotate-3">
                  <PublicationCover
                    title={catalog[0].title}
                    image={catalog[0].image}
                  />
                </div>
                <div className="w-[32%] -rotate-3 translate-y-7">
                  <PublicationCover
                    title={catalog[3].title}
                    image={catalog[3].image}
                  />
                </div>
              </div>
            )}
          </div>
        </Container>
      </section>
      <section className="py-20">
        <Container>
          <SectionHeading
            eyebrow="Presse · Accès gratuit prévu"
            title="Le Kiosque du Jour"
            description="Six regards sur l’actualité. Éditions de démonstration, sans articles publiés."
          />
          <div className="grid gap-x-10 lg:grid-cols-2">
            {press.slice(0, 4).map((p) => (
              <PressCard key={p.id} publication={p} />
            ))}
          </div>
          <SecondaryButton href="/kiosque">
            Voir tout le kiosque
          </SecondaryButton>
        </Container>
      </section>
      <section className="bg-burgundy py-20">
        <Container>
          <SectionHeading
            eyebrow="Livres et magazines · À l’unité"
            title="Le Comptoir"
            description="Des histoires à découvrir. Prix indicatifs issus de la maquette."
          />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {catalog.slice(0, 3).map((p) => (
              <PublicationCard key={p.id} publication={p} />
            ))}
          </div>
          <div className="mt-12">
            <PrimaryButton href="/comptoir">Explorer le Comptoir</PrimaryButton>
          </div>
        </Container>
      </section>
      <section className="py-20">
        <Container>
          <div className="grid gap-12 border-t border-wine pt-12 md:grid-cols-3">
            <div>
              <Eyebrow>Mon Salon</Eyebrow>
              <h2 className="mt-3 font-serif text-4xl">
                Votre lecture, à votre rythme.
              </h2>
              <p className="my-5 text-rose">
                Votre bibliothèque et la reprise de lecture seront accessibles
                avec un compte, dans une prochaine phase.
              </p>
              <SecondaryButton href="/salon">
                Découvrir Mon Salon
              </SecondaryButton>
            </div>
            <div>
              <Eyebrow>Le Pass</Eyebrow>
              <h2 className="mt-3 font-serif text-4xl">
                Un horizon de lecture.
              </h2>
              <p className="my-5 text-rose">
                Trois formules envisagées ; tarifs et conditions restent à
                confirmer.
              </p>
              <SecondaryButton href="/pass">Découvrir le Pass</SecondaryButton>
            </div>
            <div>
              <Eyebrow>Espace auteurs</Eyebrow>
              <h2 className="mt-3 font-serif text-4xl">
                Votre plume, notre vitrine.
              </h2>
              <p className="my-5 text-rose">
                Publiez, vendez, soyez lu. Un espace dédié aux voix qui font les
                livres.
              </p>
              <SecondaryButton href="/auteurs">En savoir plus</SecondaryButton>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
