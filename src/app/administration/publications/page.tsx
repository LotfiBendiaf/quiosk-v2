export const instant = false;
import Link from 'next/link';
import Form from 'next/form';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { fr } from '@/lib/i18n/fr';
import { PublicationStatusBadge, PublicationTypeBadge } from '@/components/administration/status-badges';
import { AdminDataTable, AdminTablePagination } from '@/components/administration/admin-table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { StatusForm } from './status-form';
import { Field, FieldLabel } from '@/components/ui/field';
const statuses = ['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED'] as const;
const labels = fr.publicationStatus;
const querySchema = z.object({
  q: z.string().max(100).optional(),
  status: z.enum(statuses).optional(),
  publisherId: z.string().max(128).optional(),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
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
    publisherId: raw.publisherId || undefined,
    page: raw.page ?? 1,
  });
  const { q, status, publisherId, page } = parsed.success
    ? parsed.data
    : { q: undefined, status: undefined, publisherId: undefined, page: 1 };
  const where = {
    ...(q ? { title: { contains: q, mode: 'insensitive' as const } } : {}),
    ...(status ? { status } : {}),
    ...(publisherId ? { publisherId } : {}),
  };
  const db = getDb();
  const total = await db.publication.count({ where });
  const currentPage = Math.min(page, Math.max(1, Math.ceil(total / 20)));
  const rows = await db.publication.findMany({
    where,
    orderBy: [{ updatedAt: 'desc' }, { id: 'asc' }],
    skip: (currentPage - 1) * 20,
    take: 20,
    select: {
      id: true,
      title: true,
      type: true,
      status: true,
      updatedAt: true,
    },
  });
  const url = (n: number) =>
    `/administration/publications?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), ...(publisherId ? { publisherId } : {}), page: String(n) })}`;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Publications</h1>
        <p className="text-muted-foreground">
          Gestion éditoriale du catalogue · {total} résultat(s)
        </p>
      </div>
      <Button asChild>
        <Link href="/administration/publications/nouveau">
          Nouvelle publication
        </Link>
      </Button>
      <Form
        action="/administration/publications"
        className="flex flex-wrap items-end gap-3"
      >
        <Field>
          <FieldLabel htmlFor="publication-query">Rechercher</FieldLabel>
          <Input
            id="publication-query"
            name="q"
            defaultValue={q}
            placeholder="Titre"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="publication-status">Statut</FieldLabel>
          <select
            id="publication-status"
            name="status"
            defaultValue={status || ''}
          >
            <option value="">Tous</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {labels[value]}
              </option>
            ))}
          </select>
        </Field>
        <Button type="submit">Filtrer</Button>
      </Form>
      {rows.length ? (
        <AdminDataTable>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titre</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Modification</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Navigation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.title}</TableCell>
                  <TableCell>
                    <PublicationTypeBadge value={row.type} />
                  </TableCell>
                  <TableCell><PublicationStatusBadge value={row.status} /></TableCell>
                  <TableCell>
                    {new Intl.DateTimeFormat('fr-DZ', {
                      dateStyle: 'medium',
                    }).format(row.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <StatusForm
                      id={row.id}
                      status={row.status}
                      title={row.title}
                    />
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          Options
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/administration/publications/${row.id}`}>
                            Modifier
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link
                            href={`/administration/publications/${row.id}/apercu`}
                          >
                            Aperçu privé
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AdminDataTable>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Aucune publication</EmptyTitle>
            <EmptyDescription>Essayez d’autres filtres.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <AdminTablePagination page={currentPage} total={total} href={url} />
    </div>
  );
}
