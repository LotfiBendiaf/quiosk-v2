import Link from 'next/link';
import Form from 'next/form';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import {
  AdminDataTable,
  AdminPageHeader,
  AdminTableEmptyState,
  AdminTablePagination,
} from '@/components/administration/admin-table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { businessDate } from '@/lib/i18n/fr';
import { ReferenceDelete, ReferenceEditor } from './reference-controls';

const pageSize = 20;

const querySchema = z.object({
  q: z.string().max(100).catch(''),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});
export async function ReferencePage({
  kind,
  searchParams,
}: {
  kind: 'category' | 'publisher';
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const raw = await searchParams;
  const { q, page } = querySchema.parse({
    q: raw.q ?? '',
    page: raw.page ?? 1,
  });
  const db = getDb();
  const where = {
    OR: [
      { name: { contains: q, mode: 'insensitive' as const } },
      { slug: { contains: q, mode: 'insensitive' as const } },
    ],
  };
  const total =
    kind === 'category'
      ? await db.category.count({ where })
      : await db.publisher.count({ where });
  const current = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
  const pagination = {
    where,
    orderBy: [{ name: 'asc' as const }, { id: 'asc' as const }],
    skip: (current - 1) * pageSize,
    take: pageSize,
    include: { _count: { select: { publications: true } } },
  };
  const rows =
    kind === 'category'
      ? await db.category.findMany(pagination)
      : await db.publisher.findMany(pagination);
  const path =
    kind === 'category'
      ? '/administration/categories'
      : '/administration/editeurs';
  const title = kind === 'category' ? 'Catégories' : 'Maisons d’édition';
  const url = (n: number) =>
    `${path}?${new URLSearchParams({ ...(q ? { q } : {}), page: String(n) })}`;
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={title}
        description={`${total} résultat${total > 1 ? 's' : ''}`}
        action={<ReferenceEditor kind={kind} />}
      />
      <Form action={path} className="flex flex-wrap items-end gap-3">
        <Field>
          <FieldLabel htmlFor="reference-query">Rechercher</FieldLabel>
          <Input
            id="reference-query"
            name="q"
            defaultValue={q}
            placeholder="Nom ou slug"
          />
        </Field>
        <Button>Rechercher</Button>
      </Form>
      {rows.length ? (
        <AdminDataTable>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom</TableHead>
                <TableHead>Slug</TableHead>
                {kind === 'publisher' && <TableHead>Description</TableHead>}
                <TableHead>Publications</TableHead>
                <TableHead>Création</TableHead>
                <TableHead>Modification</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.slug}</TableCell>
                  {kind === 'publisher' && (
                    <TableCell className="max-w-64 truncate">
                      {'description' in row
                        ? String(row.description ?? '')
                        : ''}
                    </TableCell>
                  )}
                  <TableCell>
                    {kind === 'publisher' ? (
                      <Link
                        className="underline"
                        href={`/administration/publications?publisherId=${row.id}`}
                      >
                        {row._count.publications}
                      </Link>
                    ) : (
                      row._count.publications
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {businessDate(row.createdAt)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums">
                    {businessDate(row.updatedAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <ReferenceEditor kind={kind} item={row} />
                      <ReferenceDelete kind={kind} item={row} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AdminDataTable>
      ) : (
        <AdminTableEmptyState />
      )}
      <AdminTablePagination
        page={current}
        total={total}
        pageSize={pageSize}
        href={url}
      />
    </div>
  );
}
