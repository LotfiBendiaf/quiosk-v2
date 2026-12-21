import { fr } from '@/lib/i18n/fr';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { ManagementForm } from '../../management-form';
export const instant = false;
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const db = getDb();
  const [author, audits] = await Promise.all([
    db.authorProfile.findUnique({
      where: { id },
      select: {
        id: true,
        displayName: true,
        biography: true,
        image: true,
        approvalStatus: true,
        createdAt: true,
        reviewedAt: true,
        rejectionReason: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            accountStatus: true,
            emailVerified: true,
          },
        },
        publications: {
          select: {
            publication: { select: { id: true, title: true, status: true } },
          },
        },
      },
    }),
    db.auditLog.findMany({
      where: { entityType: 'AuthorProfile', entityId: id },
      select: {
        id: true,
        action: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ]);
  if (!author) notFound();
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/administration/auteurs" className="underline">
        ← Auteurs
      </Link>
      <h1 className="font-serif text-4xl">{author.displayName}</h1>
      <p>
        Statut :{' '}
        {
          { PENDING: 'En attente', APPROVED: 'Approuvé', REJECTED: 'Refusé' }[
            author.approvalStatus
          ]
        }
      </p>
      <p>
        Compte :{' '}
        <Link
          className="underline"
          href={`/administration/utilisateurs/${author.user.id}`}
        >
          {author.user.name} — {author.user.email}
        </Link>
      </p>
      <p>Candidature : {author.createdAt.toLocaleString('fr-FR')}</p>
      {author.reviewedAt && (
        <p>Dernière décision : {author.reviewedAt.toLocaleString('fr-FR')}</p>
      )}
      {author.rejectionReason && (
        <p>Motif du refus : {author.rejectionReason}</p>
      )}
      <section>
        <h2 className="text-2xl">Biographie</h2>
        <p className="whitespace-pre-wrap">
          {author.biography || 'Aucune biographie.'}
        </p>
      </section>
      {author.approvalStatus === 'PENDING' && (
        <div className="flex gap-3">
          <ManagementForm id={id} operation="approve" label="Approuver" />
          <ManagementForm id={id} operation="reject" label="Refuser" />
        </div>
      )}
      <section>
        <h2 className="text-2xl">Publications associées</h2>
        {author.publications.length ? (
          <ul>
            {author.publications.map(({ publication }) => (
              <li key={publication.id}>
                <Link
                  className="underline"
                  href={`/administration/publications/${publication.id}`}
                >
                  {publication.title}
                </Link>{' '}
                — {fr.publicationStatus[publication.status]}
              </li>
            ))}
          </ul>
        ) : (
          <p>Aucune publication associée.</p>
        )}
      </section>
      <section>
        <h2 className="text-2xl">Historique administratif</h2>
        {audits.length ? (
          <ul>
            {audits.map((a) => (
              <li key={a.id}>
                {a.action} — {a.actor.name} —{' '}
                {a.createdAt.toLocaleString('fr-FR')}
              </li>
            ))}
          </ul>
        ) : (
          <p>Aucune décision enregistrée.</p>
        )}
      </section>
    </div>
  );
}
