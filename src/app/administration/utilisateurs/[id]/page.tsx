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
  const [user, audits] = await Promise.all([
    db.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        accountStatus: true,
        emailVerified: true,
        createdAt: true,
        suspendedAt: true,
        suspensionReason: true,
        authorProfile: {
          select: { id: true, displayName: true, approvalStatus: true },
        },
      },
    }),
    db.auditLog.findMany({
      where: { entityType: 'User', entityId: id },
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
  if (!user) notFound();
  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/administration/utilisateurs" className="underline">
        ← Utilisateurs
      </Link>
      <h1 className="font-serif text-4xl">{user.name}</h1>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt>E-mail</dt>
          <dd>{user.email}</dd>
        </div>
        <div>
          <dt>Rôle</dt>
          <dd>
            {
              { READER: 'Lecteur', AUTHOR: 'Auteur', ADMIN: 'Administrateur' }[
                user.role
              ]
            }
          </dd>
        </div>
        <div>
          <dt>Compte</dt>
          <dd>{user.accountStatus === 'ACTIVE' ? 'Actif' : 'Suspendu'}</dd>
        </div>
        <div>
          <dt>E-mail vérifié</dt>
          <dd>{user.emailVerified ? 'Oui' : 'Non'}</dd>
        </div>
        <div>
          <dt>Inscription</dt>
          <dd>{user.createdAt.toLocaleString('fr-FR')}</dd>
        </div>
        {user.suspendedAt && (
          <div>
            <dt>Suspension</dt>
            <dd>
              {user.suspendedAt.toLocaleString('fr-FR')} —{' '}
              {user.suspensionReason}
            </dd>
          </div>
        )}
      </dl>
      {user.authorProfile && (
        <p>
          Profil auteur :{' '}
          <Link
            className="underline"
            href={`/administration/auteurs/${user.authorProfile.id}`}
          >
            {user.authorProfile.displayName} (
            {
              {
                PENDING: 'En attente',
                APPROVED: 'Approuvé',
                REJECTED: 'Refusé',
              }[user.authorProfile.approvalStatus]
            }
            )
          </Link>
        </p>
      )}
      {user.accountStatus === 'ACTIVE' ? (
        <ManagementForm
          id={id}
          operation="suspend"
          label="Suspendre le compte"
        />
      ) : (
        <ManagementForm
          id={id}
          operation="restore"
          label="Restaurer le compte"
        />
      )}
      <section>
        <h2 className="text-2xl">Historique administratif</h2>
        {audits.length ? (
          <ul className="mt-3 space-y-2">
            {audits.map((a) => (
              <li key={a.id}>
                {a.action} — {a.actor.name} —{' '}
                {a.createdAt.toLocaleString('fr-FR')}
              </li>
            ))}
          </ul>
        ) : (
          <p>Aucun changement administratif.</p>
        )}
      </section>
    </div>
  );
}
