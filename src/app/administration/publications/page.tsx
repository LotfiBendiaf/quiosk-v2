export const instant = false;
import Link from 'next/link';
import Form from 'next/form';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { PublicationStatus } from '@/generated/prisma/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/table';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty';
import { updatePublicationStatus } from './actions';
const statuses = ['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED'] as const;
const labels: Record<PublicationStatus, string> = {
  DRAFT: 'Brouillon',
  IN_REVIEW: 'En révision',
  PUBLISHED: 'Publiée',
  ARCHIVED: 'Archivée',
};
const querySchema = z.object({
  q: z.string().max(100).optional(),
  status: z.enum(statuses).optional(),
  page: z.coerce.number().int().positive().catch(1),
});
export default async function PublicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const raw = await searchParams;
  const parsed = querySchema.safeParse({
    q: raw.q,
    status: raw.status || undefined,
    page: raw.page ?? 1,
  });
  const { q, status, page } = parsed.success
    ? parsed.data
    : { q: undefined, status: undefined, page: 1 };
  const where = {
    ...(q ? { title: { contains: q, mode: 'insensitive' as const } } : {}),
    ...(status ? { status } : {}),
  };
  const db = getDb();
  const [total, rows] = await Promise.all([
    db.publication.count({ where }),
    db.publication.findMany({
      where,
      orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * 20,
      take: 20,
      select: {
        id: true,
        title: true,
        type: true,
        status: true,
        updatedAt: true,
      },
    }),
  ]);
  const url = (n: number) =>
    `/administration/publications?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(n) })}`;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Publications</h1>
        <p className="text-muted-foreground">
          Gestion éditoriale du catalogue · {total} résultat(s)
        </p>
      </div>
      <Form
        action="/administration/publications"
        className="flex flex-wrap items-end gap-3"
      >
        <label className="grid gap-1 text-sm">
          Rechercher
          <Input name="q" defaultValue={q} placeholder="Titre" />
        </label>
        <label className="grid gap-1 text-sm">
          Statut
          <select name="status" defaultValue={status || ''}>
            <option value="">Tous</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {labels[value]}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit">Filtrer</Button>
      </Form>
      {rows.length ? (
        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titre</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Modification</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.title}</TableCell>
                  <TableCell>{row.type}</TableCell>
                  <TableCell>{labels[row.status]}</TableCell>
                  <TableCell>
                    {new Intl.DateTimeFormat('fr-DZ', {
                      dateStyle: 'medium',
                    }).format(row.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <form
                      action={updatePublicationStatus}
                      className="flex gap-2"
                    >
                      <input type="hidden" name="id" value={row.id} />
                      <select
                        name="status"
                        defaultValue={row.status}
                        aria-label={`Statut de ${row.title}`}
                      >
                        {statuses.map((value) => (
                          <option key={value} value={value}>
                            {labels[value]}
                          </option>
                        ))}
                      </select>
                      <Button size="sm" type="submit">
                        Enregistrer
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Aucune publication</EmptyTitle>
            <EmptyDescription>Essayez d’autres filtres.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <nav aria-label="Pagination" className="flex gap-4">
        <Button asChild variant="outline" aria-disabled={page <= 1}>
          <Link href={url(Math.max(1, page - 1))}>Précédent</Link>
        </Button>
        <span className="self-center">Page {page}</span>
        {page * 20 < total && (
          <Button asChild variant="outline">
            <Link href={url(page + 1)}>Suivant</Link>
          </Button>
        )}
      </nav>
    </div>
  );
}
