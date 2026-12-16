import { Container, SectionHeading, EmptyState } from '@/components/shared/design';
export const metadata={title:'Mon Salon'};
export default function Page(){return <Container className="py-20"><SectionHeading eyebrow="Votre espace de lecture" title="Mon Salon" description="Reprenez là où vous vous êtes arrêté."/><EmptyState title="Votre bibliothèque prend forme" description="La bibliothèque personnelle et le lecteur seront disponibles après la mise en place des comptes et des droits d’accès."/></Container>}
