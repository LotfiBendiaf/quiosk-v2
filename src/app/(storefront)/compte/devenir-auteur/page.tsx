import Link from 'next/link';
import { Container } from '@/components/shared/design';
import { requireAuth } from '@/server/authorization';
import { getDb } from '@/server/db';
import { ApplicationForm } from './application-form';
export const metadata = { title: 'Devenir auteur' };
export const instant = false;
export default async function Page() {
  const user = await requireAuth();
  const profile = await getDb().authorProfile.findUnique({
    where: { userId: user.id },
    select: {
      displayName: true,
      biography: true,
      image: true,
      approvalStatus: true,
      rejectionReason: true,
      publications: { select: { publicationId: true }, take: 1 },
    },
  });
  const eligible =
    user.role === 'READER' &&
    user.emailVerified &&
    (!profile ||
      (profile.approvalStatus === 'REJECTED' && !profile.publications.length));
  return (
    <Container className="py-16">
      <h1 className="font-serif text-4xl">Devenir auteur</h1>
      {!user.emailVerified && (
        <p className="mt-6">Vérifiez d’abord votre adresse e-mail.</p>
      )}
      {profile?.approvalStatus === 'PENDING' && (
        <p className="mt-6">Votre candidature est en attente d’examen.</p>
      )}
      {profile?.approvalStatus === 'APPROVED' && (
        <p className="mt-6">Votre profil auteur est approuvé.</p>
      )}
      {profile?.approvalStatus === 'REJECTED' && (
        <p className="mt-6">
          Candidature refusée : {profile.rejectionReason}. Vous pouvez corriger
          votre profil et soumettre une nouvelle candidature.
        </p>
      )}
      {eligible && (
        <ApplicationForm
          defaults={
            profile
              ? {
                  displayName: profile.displayName,
                  biography: profile.biography ?? '',
                  image: profile.image ?? '',
                }
              : undefined
          }
        />
      )}
      <Link className="mt-8 inline-block underline" href="/compte">
        Retour au compte
      </Link>
    </Container>
  );
}
