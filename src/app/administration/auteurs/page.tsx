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
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  page: z.coerce.number().int().min(1).max(10000).default(1),
});
const approvalLabel = {
  PENDING: 'En attente',
  APPROVED: 'Approuvé',
  REJECTED: 'Refusé',
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireAdmin();
  const raw = await searchParams;
  const parsed = query.safeParse({ ...raw, status: raw.status || undefined });
  const v = parsed.success ? parsed.data : query.parse({});
  const where: Prisma.AuthorProfileWhereInput = {
    approvalStatus: v.status,
    OR: v.q
      ? [
          { displayName: { contains: v.q, mode: 'insensitive' } },
          {
            user: {
              OR: [
                { name: { contains: v.q, mode: 'insensitive' } },
                { email: { contains: v.q, mode: 'insensitive' } },
              ],
            },
          },
        ]
      : undefined,
  };
  const db = getDb();
  const total = await db.authorProfile.count({ where });
  const page = Math.min(v.page, Math.max(1, Math.ceil(total / 20)));
  const authors = await db.authorProfile.findMany({
    where,
    select: {
      id: true,
      displayName: true,
      approvalStatus: true,
      createdAt: true,
      reviewedAt: true,
      user: { select: { name: true, email: true } },
      _count: { select: { publications: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
    skip: (page - 1) * 20,
  });
  const url = (n: number) =>
    `/administration/auteurs?${new URLSearchParams({ q: v.q, status: v.status ?? '', page: String(n) })}`;
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl">Auteurs</h1>
      <p>{total} profil(s)</p>
      <Form action="/administration/auteurs" className="flex flex-wrap gap-2">
        <Input
          name="q"
          aria-label="Rechercher un auteur"
          placeholder="Auteur ou compte"
          defaultValue={v.q}
          className="max-w-xs"
        />
        <select
          name="status"
          aria-label="Statut de candidature"
          defaultValue={v.status ?? ''}
          className="rounded-md border bg-background p-2"
        >
          <option value="">Tous les statuts</option>
          <option value="PENDING">En attente</option>
          <option value="APPROVED">Approuvé</option>
          <option value="REJECTED">Refusé</option>
        </select>
        <Button type="submit">Filtrer</Button>
      </Form>
      {authors.length ? (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Auteur</TableHead>
                <TableHead>Compte lié</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Candidature</TableHead>
                <TableHead>Publications</TableHead>
                <TableHead>Dernière décision</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {authors.map((author) => (
                <TableRow key={author.id}>
                  <TableCell>
                    <Link
                      className="underline"
                      href={`/administration/auteurs/${author.id}`}
                    >
                      {author.displayName}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {author.user.name}
                    <small className="block">{author.user.email}</small>
                  </TableCell>
                  <TableCell>{approvalLabel[author.approvalStatus]}</TableCell>
                  <TableCell>
                    {author.createdAt.toLocaleDateString('fr-FR')}
                  </TableCell>
                  <TableCell>{author._count.publications}</TableCell>
                  <TableCell>
                    {author.reviewedAt?.toLocaleDateString('fr-FR') ?? '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Aucun auteur</EmptyTitle>
            <EmptyDescription>
              Aucun profil ne correspond à ces filtres.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <nav aria-label="Pagination" className="flex gap-4">
        {page > 1 && <Link href={url(page - 1)}>Précédent</Link>}
        <span>
          Page {page} sur {Math.max(1, Math.ceil(total / 20))}
        </span>
        {page * 20 < total && <Link href={url(page + 1)}>Suivant</Link>}
      </nav>
    </div>
  );
}
