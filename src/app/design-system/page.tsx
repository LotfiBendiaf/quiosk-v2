import { notFound } from 'next/navigation';
import {
  Container,
  SectionHeading,
  PublicationCard,
  PressCard,
  PriceDisplay,
  ReadingProgress,
  EmptyState,
  LoadingState,
  StatusBadge,
  FormField,
  Button,
} from '@/components/shared/design';
const palette = {
  ink: 'h-20 bg-ink',
  burgundy: 'h-20 bg-burgundy',
  wine: 'h-20 bg-wine',
  copper: 'h-20 bg-copper',
  champagne: 'h-20 bg-champagne',
  ivory: 'h-20 bg-ivory',
  rose: 'h-20 bg-rose',
  success: 'h-20 bg-success',
  warning: 'h-20 bg-warning',
  error: 'h-20 bg-error',
  information: 'h-20 bg-information',
};
import * as Dialog from '@radix-ui/react-dialog';
export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <Container className="space-y-12 py-20">
      <SectionHeading
        eyebrow="Interne · Design system"
        title="La grammaire Quiosk"
        description="Palette, typographie et composants de référence."
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            'ink',
            'burgundy',
            'wine',
            'copper',
            'champagne',
            'ivory',
            'rose',
            'success',
            'warning',
            'error',
            'information',
          ] as const
        ).map((x) => (
          <div key={x} className="overflow-hidden rounded border border-wine">
            <div className={palette[x]} />
            <p className="p-3 text-sm capitalize">{x}</p>
          </div>
        ))}
      </div>
      <div>
        <p className="font-serif text-5xl">
          Cormorant Garamond — L’art de lire
        </p>
        <p className="mt-4 font-sans">
          Inter — navigation et lecture opérationnelle
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button>Action principale</Button>
        <Button variant="secondary">Action secondaire</Button>
        <StatusBadge>En préparation</StatusBadge>
        <StatusBadge tone="success">Disponible</StatusBadge>
        <StatusBadge tone="warning">À confirmer</StatusBadge>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <PublicationCard title="Les Rues d’Alger" category="Roman" />
        <PressCard title="Journal du Jour" category="Quotidien" />
      </div>
      <PriceDisplay amount={1200} />
      <ReadingProgress value={38} />
      <FormField
        id="demo"
        label="Votre adresse e-mail"
        type="email"
        placeholder="vous@exemple.dz"
      />
      <EmptyState
        title="Bibliothèque vide"
        description="Vos lectures apparaîtront ici."
      />
      <LoadingState />
      <div className="bg-ivory p-8 font-serif text-2xl leading-relaxed text-ink">
        Une surface de lecture calme, claire et généreuse. Les mots retrouvent
        toute leur place.
      </div>
      <Dialog.Root>
        <Dialog.Trigger asChild>
          <Button variant="secondary">Ouvrir le dialogue</Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/80" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[min(90vw,28rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-wine bg-burgundy p-8">
            <Dialog.Title className="font-serif text-3xl">
              Un instant de lecture
            </Dialog.Title>
            <Dialog.Description className="mt-3 text-rose">
              Exemple de dialogue accessible.
            </Dialog.Description>
            <Dialog.Close asChild>
              <Button className="mt-6">Fermer</Button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </Container>
  );
}
