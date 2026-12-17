import {
  Container,
  EditorialHeading,
  PrimaryButton,
} from '@/components/shared/design';
export default function NotFound() {
  return (
    <Container className="py-24">
      <EditorialHeading>Page introuvable.</EditorialHeading>
      <div className="mt-8">
        <PrimaryButton href="/">Retour à l’accueil</PrimaryButton>
      </div>
    </Container>
  );
}
