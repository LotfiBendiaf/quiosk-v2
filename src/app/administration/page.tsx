import Link from 'next/link';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
export const instant = false;
export default async function Page() {
  await requireAdmin();
  const db = getDb();
  const [
    total,
    books,
    magazines,
    press,
    published,
    drafts,
    review,
    users,
    authors,
    operations,
  ] = await Promise.all([
    db.publication.count(),
    db.publication.count({ where: { type: 'BOOK' } }),
    db.publication.count({ where: { type: 'MAGAZINE' } }),
    db.publication.count({ where: { type: 'PRESS' } }),
    db.publication.count({ where: { status: 'PUBLISHED' } }),
    db.publication.count({ where: { status: 'DRAFT' } }),
    db.publication.count({ where: { status: 'IN_REVIEW' } }),
    db.user.count(),
    db.authorProfile.count({ where: { approvalStatus: 'APPROVED' } }),
    db.auditLog.findMany({
      take: 8,
      orderBy: { createdAt: 'desc' },
      select: { id: true, action: true, entityType: true, createdAt: true },
    }),
  ]);
  const metrics = [
    ['Publications', total],
    ['Livres', books],
    ['Magazines', magazines],
    ['Presse', press],
    ['Titres publiés', published],
    ['Brouillons', drafts],
    ['En révision', review],
    ['Utilisateurs', users],
    ['Auteurs approuvés', authors],
  ] as const;
  return (
    <div className="space-y-8">
      <h1 className="font-serif text-4xl">Vue d’ensemble</h1>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map(([label, value]) => (
          <div key={label} className="rounded-[20px] border border-wine bg-burgundy p-6">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-serif text-4xl font-semibold text-champagne">{value}</dd>
          </div>
        ))}
      </dl>
      <Link
        className="text-primary underline"
        href="/administration/publications"
      >
        Gérer les publications
      </Link>
      <section>
        <h2 className="mb-3 font-serif text-2xl">
          Opérations éditoriales récentes
        </h2>
        <ul className="space-y-2">
          {operations.map((op) => (
            <li key={op.id} className="rounded-xl border border-wine bg-burgundy p-3">
              {op.action} · {op.entityType} ·{' '}
              {new Intl.DateTimeFormat('fr-DZ', {
                dateStyle: 'medium',
                timeStyle: 'short',
              }).format(op.createdAt)}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
