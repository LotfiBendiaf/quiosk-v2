import { Container, SectionHeading } from '@/components/shared/design';
export const metadata = { title: 'Vérification de l’adresse' };
export default function Page() {
  return (
    <Container className="py-20">
      <SectionHeading
        eyebrow="Sécurité du compte"
        title="Vérifiez votre adresse"
        description="Si le service de courriel est configuré, un lien de vérification vous a été envoyé."
      />
    </Container>
  );
}
