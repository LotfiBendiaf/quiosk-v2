import { Container, SectionHeading } from '@/components/shared/design';
import { requireAuth } from '@/server/authorization';
export const metadata = { title: 'Mon compte' };
export default async function Page() {
  const user = await requireAuth();
  return (
    <Container className="py-20">
      <SectionHeading
        eyebrow="Paramètres"
        title="Mon compte"
        description="Vos informations personnelles."
      />
      <dl className="mt-10 space-y-5">
        <div>
          <dt className="text-rose">Nom</dt>
          <dd>{user.name}</dd>
        </div>
        <div>
          <dt className="text-rose">Adresse e-mail</dt>
          <dd>{user.email}</dd>
        </div>
      </dl>
    </Container>
  );
}
