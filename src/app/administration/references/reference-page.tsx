import Link from 'next/link';
import Form from 'next/form';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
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
import { Empty, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import { ReferenceDelete, ReferenceEditor } from './reference-controls';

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
  const current = Math.min(page, Math.max(1, Math.ceil(total / 20)));
  const pagination = {
    where,
    orderBy: [{ name: 'asc' as const }, { id: 'asc' as const }],
    skip: (current - 1) * 20,
    take: 20,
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
      <header>
        <h1 className="font-serif text-4xl">{title}</h1>
        <p className="text-muted-foreground">{total} résultat(s)</p>
      </header>
      <ReferenceEditor kind={kind} />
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
        <div className="overflow-x-auto rounded-lg border">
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
                  <TableCell>
                    {row.createdAt.toLocaleDateString('fr-DZ')}
                  </TableCell>
                  <TableCell>
                    {row.updatedAt.toLocaleDateString('fr-DZ')}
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
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Aucun résultat</EmptyTitle>
          </EmptyHeader>
        </Empty>
      )}
      <nav aria-label="Pagination" className="flex items-center gap-3">
        {current > 1 && (
          <Button asChild variant="outline">
            <Link href={url(current - 1)}>Précédent</Link>
          </Button>
        )}
        <span>Page {current}</span>
        {current * 20 < total && (
          <Button asChild variant="outline">
            <Link href={url(current + 1)}>Suivant</Link>
          </Button>
        )}
      </nav>
    </div>
  );
}
