import Link from 'next/link';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { Container, SectionHeading } from '@/components/shared/design';
import { buttonVariants } from '@/components/ui/button';

export const metadata = { title: 'Espace auteurs' };
export default async function Page() {
  const user = await getCurrentUser();
  const profile = user ? await getDb().authorProfile.findUnique({ where: { userId: user.id } }) : null;
  const approved = user?.emailVerified && user.role === 'AUTHOR' && profile?.approvalStatus === 'APPROVED';
  return <Container className="py-12 sm:py-16">
    <SectionHeading eyebrow="Espace auteurs" title="Votre plume, notre vitrine" description="Publiez, vendez, soyez lu." />
    <div className="mt-8 rounded-[20px] border border-border bg-card p-5 sm:p-8">
      {approved ? <><h2 className="font-serif text-3xl">Votre espace auteur</h2><p className="mt-2">Suivez vos soumissions et vos publications depuis votre tableau de bord.</p><Link href="/auteur" className={`${buttonVariants()} mt-5`}>Accéder à mon espace</Link></> :
      !user ? <><h2 className="font-serif text-3xl">Devenir auteur sur Quiosk</h2><p className="mt-2">Créez un compte, vérifiez votre adresse e-mail, puis présentez votre candidature à l’équipe éditoriale. La publication reste soumise à validation.</p><div className="mt-5 flex flex-wrap gap-3"><Link href="/inscription" className={buttonVariants()}>S’inscrire</Link><Link href="/connexion" className={buttonVariants({ variant: 'outline' })}>Se connecter</Link></div></> :
      !user.emailVerified ? <p>Vérifiez votre adresse e-mail avant de proposer votre candidature.</p> :
      profile?.approvalStatus === 'PENDING' ? <><h2 className="font-serif text-3xl">Candidature en cours d’examen</h2><p className="mt-2">Votre dossier a été transmis à l’équipe éditoriale.</p></> :
      profile?.approvalStatus === 'REJECTED' ? <><h2 className="font-serif text-3xl">Retour sur votre candidature</h2><p className="mt-2">{profile.rejectionReason || 'Votre candidature n’a pas été retenue.'}</p><Link href="/compte/devenir-auteur" className={`${buttonVariants()} mt-5`}>Consulter les options de nouvelle soumission</Link></> :
      <><h2 className="font-serif text-3xl">Proposer votre candidature</h2><p className="mt-2">Présentez votre parcours et vos projets. L’accès à la publication est accordé après examen éditorial.</p><Link href="/compte/devenir-auteur" className={`${buttonVariants()} mt-5`}>Devenir auteur</Link></>}
    </div>
  </Container>;
}
