import {
  Container,
  SectionHeading,
  EmptyState,
} from '@/components/shared/design';
import Link from 'next/link';
export const metadata = { title: 'Espace auteurs' };
export default function Page() {
  return (
    <Container className="py-20">
      <SectionHeading
        eyebrow="Espace auteurs"
        title="Votre plume, notre vitrine"
        description="Publiez, vendez, soyez lu."
      />
      <EmptyState
        title="L’espace de publication arrive"
        description="Le dépôt sécurisé, la validation éditoriale et le suivi des ventes seront développés après définition des règles métier."
      />
      <Link
        href="/compte/devenir-auteur"
        className="mt-8 inline-block underline"
      >
        Proposer ma candidature d’auteur
      </Link>
    </Container>
  );
}
