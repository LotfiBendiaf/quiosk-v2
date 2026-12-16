import { Container, SectionHeading, EmptyState } from '@/components/shared/design';
export const metadata={title:'Le Pass'};
export default function Page(){return <Container className="py-20"><SectionHeading eyebrow="Abonnement" title="Le Pass" description="Lisez sans compter, selon une offre encore à définir."/><EmptyState title="Une formule en préparation" description="Tarifs, catalogue inclus et conditions d’accès sont à confirmer avant toute souscription."/></Container>}
