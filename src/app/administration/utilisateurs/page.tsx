import { businessDate } from '@/lib/i18n/fr';
import { UserRoleBadge, EmailVerificationBadge, AccountStatusBadge, AuthorApprovalBadge } from '@/components/administration/status-badges';
import { AdminDataTable, AdminTablePagination } from '@/components/administration/admin-table';
import Form from 'next/form';
import Link from 'next/link';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { Prisma } from '@/generated/prisma/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty';
export const instant = false;
const query = z.object({
  q: z.string().max(100).default(''),
  role: z.enum(['READER', 'AUTHOR', 'ADMIN']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
  verified: z.enum(['yes', 'no']).optional(),
  sort: z.enum(['recent', 'oldest', 'name']).default('recent'),
  page: z.coerce.number().int().min(1).max(10000).default(1),
});
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireAdmin();
  const raw = await searchParams;
  const parsed = query.safeParse({
    ...raw,
    role: raw.role || undefined,
    status: raw.status || undefined,
    verified: raw.verified || undefined,
  });
  const v = parsed.success ? parsed.data : query.parse({});
  const where: Prisma.UserWhereInput = {
    role: v.role,
    accountStatus: v.status,
    emailVerified: v.verified ? v.verified === 'yes' : undefined,
    OR: v.q
      ? [
          { name: { contains: v.q, mode: 'insensitive' } },
          { email: { contains: v.q, mode: 'insensitive' } },
        ]
      : undefined,
  };
  const db = getDb();
  const total = await db.user.count({ where });
  const page = Math.min(v.page, Math.max(1, Math.ceil(total / 20)));
  const users = await db.user.findMany({
    where,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      accountStatus: true,
      emailVerified: true,
      createdAt: true,
      authorProfile: { select: { approvalStatus: true } },
    },
    orderBy:
      v.sort === 'name'
        ? { name: 'asc' }
        : { createdAt: v.sort === 'oldest' ? 'asc' : 'desc' },
    take: 20,
    skip: (page - 1) * 20,
  });
  const url = (n: number) =>
    `/administration/utilisateurs?${new URLSearchParams({ q: v.q, role: v.role ?? '', status: v.status ?? '', verified: v.verified ?? '', sort: v.sort, page: String(n) })}`;
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl">Utilisateurs</h1>
      <p>{total} compte(s)</p>
      <Form
        action="/administration/utilisateurs"
        className="flex flex-wrap gap-2"
      >
        <Input
          name="q"
          aria-label="Rechercher par nom ou e-mail"
          placeholder="Nom ou e-mail"
          defaultValue={v.q}
          className="max-w-xs"
        />
        <select
          name="role"
          aria-label="Rôle"
          defaultValue={v.role ?? ''}
          className="rounded-md border bg-background p-2"
        >
          <option value="">Tous les rôles</option>
          <option value="READER">Lecteur</option>
          <option value="AUTHOR">Auteur</option>
          <option value="ADMIN">Administrateur</option>
        </select>
        <select
          name="status"
          aria-label="État du compte"
          defaultValue={v.status ?? ''}
          className="rounded-md border bg-background p-2"
        >
          <option value="">Tous les états</option>
          <option value="ACTIVE">Actif</option>
          <option value="SUSPENDED">Suspendu</option>
        </select>
        <select
          name="verified"
          aria-label="Vérification"
          defaultValue={v.verified ?? ''}
          className="rounded-md border bg-background p-2"
        >
          <option value="">Toutes les vérifications</option>
          <option value="yes">Vérifié</option>
          <option value="no">Non vérifié</option>
        </select>
        <select
          name="sort"
          aria-label="Tri"
          defaultValue={v.sort}
          className="rounded-md border bg-background p-2"
        >
          <option value="recent">Récents</option>
          <option value="oldest">Anciens</option>
          <option value="name">Nom</option>
        </select>
        <Button type="submit">Filtrer</Button>
      </Form>
      {users.length ? (
        <AdminDataTable>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Compte</TableHead>
                <TableHead>Rôle</TableHead>
                <TableHead>Vérification</TableHead>
                <TableHead>État</TableHead>
                <TableHead>Auteur</TableHead>
                <TableHead>Inscription</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <Link
                      className="flex items-center gap-2 underline"
                      href={`/administration/utilisateurs/${user.id}`}
                    >
                      <span className="flex size-8 items-center justify-center rounded-full bg-muted">
                        {user.name.slice(0, 2).toUpperCase()}
                      </span>
                      <span>
                        {user.name}
                        <small className="block text-muted-foreground">
                          {user.email}
                        </small>
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell><UserRoleBadge value={user.role} /></TableCell>
                  <TableCell>
                    <EmailVerificationBadge value={user.emailVerified} />
                  </TableCell>
                  <TableCell>
                    <AccountStatusBadge value={user.accountStatus} />
                  </TableCell>
                  <TableCell>
                    {user.authorProfile
                      ? <AuthorApprovalBadge value={user.authorProfile.approvalStatus} />
                      : '—'}
                  </TableCell>
                  <TableCell>
                    {businessDate(user.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AdminDataTable>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Aucun compte</EmptyTitle>
            <EmptyDescription>
              Aucun utilisateur ne correspond à ces filtres.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <AdminTablePagination page={page} total={total} href={url} />
    </div>
  );
}
