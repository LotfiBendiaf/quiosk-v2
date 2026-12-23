import { Container, SectionHeading } from '@/components/shared/design';
import { requireAuth } from '@/server/authorization';
import { getDb } from '@/server/db';
import Link from 'next/link';
export const metadata = { title: 'Mon compte' };
export default async function Page() {
  const user = await requireAuth();
  const profile = await getDb().authorProfile.findUnique({
    where: { userId: user.id },
    select: { approvalStatus: true, rejectionReason: true },
  });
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
      <div className="mt-8">
        <p>
          Statut auteur :{' '}
          {profile?.approvalStatus === 'PENDING'
            ? 'Candidature en attente'
            : profile?.approvalStatus === 'APPROVED'
              ? 'Approuvé'
              : profile?.approvalStatus === 'REJECTED'
                ? `Refusé — ${profile.rejectionReason ?? 'motif indisponible'}`
                : 'Aucune candidature'}
        </p>
        <Link className="underline" href="/compte/devenir-auteur">
          {profile?.approvalStatus === 'REJECTED'
            ? 'Soumettre à nouveau'
            : 'Devenir auteur'}
        </Link>
      </div>
    </Container>
  );
}
