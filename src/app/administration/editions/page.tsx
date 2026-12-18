import { PublicationCover } from '@/components/shared/design';
import Form from 'next/form';
import Link from 'next/link';
import { z } from 'zod';
import { requireAdmin } from '@/server/authorization';
import { getDb } from '@/server/db';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty';
import type { Prisma } from '@/generated/prisma/client';
export const instant = false;
const query = z.object({
  q: z.string().max(100).optional(),
  parent: z.string().max(128).optional(),
  type: z.enum(['MAGAZINE', 'PRESS']).optional(),
  status: z.enum(['DRAFT', 'IN_REVIEW', 'PUBLISHED', 'ARCHIVED']).optional(),
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
  sort: z.enum(['recent', 'ancien', 'date', 'numero']).default('recent'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});
const labels = {
  DRAFT: 'Brouillon',
  IN_REVIEW: 'En révision',
  PUBLISHED: 'Publié',
  ARCHIVED: 'Archivé',
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await requireAdmin();
  const raw = await searchParams;
  const s = query.safeParse({
    ...raw,
    parent: raw.parent || undefined,
    type: raw.type || undefined,
    status: raw.status || undefined,
    from: raw.from || undefined,
    to: raw.to || undefined,
  });
  const v = s.success ? s.data : query.parse({});
  const db = getDb();
  const where: Prisma.PublicationIssueWhereInput = {
    publicationId: v.parent || undefined,
    publication: { type: v.type || undefined },
    status: v.status || undefined,
    editionDate:
      v.from || v.to
        ? {
            gte: v.from ? new Date(v.from) : undefined,
            lte: v.to ? new Date(`${v.to}T23:59:59Z`) : undefined,
          }
        : undefined,
    OR: v.q
      ? [
          { issueNumber: { contains: v.q, mode: 'insensitive' } },
          { editionLabel: { contains: v.q, mode: 'insensitive' } },
          { publication: { title: { contains: v.q, mode: 'insensitive' } } },
        ]
      : undefined,
  };
  const [total, parents] = await Promise.all([
    db.publicationIssue.count({ where }),
    db.publication.findMany({
      where: { type: { in: ['MAGAZINE', 'PRESS'] } },
      select: { id: true, title: true },
      orderBy: { title: 'asc' },
    }),
  ]);
  const page = Math.min(v.page, Math.max(1, Math.ceil(total / 20)));
  const rows = await db.publicationIssue.findMany({
    where,
    include: {
      publication: {
        select: { title: true, type: true, slug: true, coverImage: true },
      },
    },
    orderBy:
      v.sort === 'ancien'
        ? { updatedAt: 'asc' }
        : v.sort === 'date'
          ? { editionDate: 'desc' }
          : v.sort === 'numero'
            ? { issueNumber: 'asc' }
            : { updatedAt: 'desc' },
    take: 20,
    skip: (page - 1) * 20,
  });
  const url = (n: number) =>
    `/administration/editions?${new URLSearchParams({ ...(Object.fromEntries(Object.entries(raw).filter(([, x]) => x && x !== '')) as Record<string, string>), page: String(n) })}`;
  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <div>
          <h1 className="font-serif text-4xl">Numéros et éditions</h1>
          <p className="text-muted-foreground">{total} résultat(s)</p>
        </div>
        <Button asChild>
          <Link href="/administration/editions/nouveau">Nouveau numéro</Link>
        </Button>
      </div>
      <Form
        action="/administration/editions"
        className="grid gap-2 md:grid-cols-4"
      >
        <Input
          name="q"
          aria-label="Rechercher"
          placeholder="Rechercher"
          defaultValue={v.q}
        />
        <select
          name="parent"
          aria-label="Publication parente"
          defaultValue={v.parent || ''}
        >
          <option value="">Toutes les publications</option>
          {parents.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
        <select name="type" aria-label="Type" defaultValue={v.type || ''}>
          <option value="">Tous les types</option>
          <option value="MAGAZINE">Magazine</option>
          <option value="PRESS">Presse</option>
        </select>
        <select name="status" aria-label="Statut" defaultValue={v.status || ''}>
          <option value="">Tous les statuts</option>
          {Object.entries(labels).map(([k, l]) => (
            <option key={k} value={k}>
              {l}
            </option>
          ))}
        </select>
        <Input
          name="from"
          type="date"
          aria-label="Depuis"
          defaultValue={v.from}
        />
        <Input
          name="to"
          type="date"
          aria-label="Jusqu’au"
          defaultValue={v.to}
        />
        <select name="sort" aria-label="Tri" defaultValue={v.sort}>
          <option value="recent">Modifié récemment</option>
          <option value="ancien">Modifié anciennement</option>
          <option value="date">Date de l’édition</option>
          <option value="numero">Numéro</option>
        </select>
        <Button>Filtrer</Button>
      </Form>
      {rows.length ? (
        <Table>
          <TableHeader>
            <TableRow>
              {[
                'Couverture',
                'Publication',
                'Numéro',
                'Édition',
                'Date',
                'Type',
                'Accès',
                'Prix DZD',
                'Statut',
                'Modification',
                'Actions',
              ].map((x) => (
                <TableHead key={x}>{x}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((i) => (
              <TableRow key={i.id}>
                <TableCell>
                  <div className="w-9">
                    <PublicationCover
                      title={i.publication.title}
                      image={i.coverImage || i.publication.coverImage}
                    />
                  </div>
                </TableCell>
                <TableCell>{i.publication.title}</TableCell>
                <TableCell>{i.issueNumber}</TableCell>
                <TableCell>{i.editionLabel || '—'}</TableCell>
                <TableCell>
                  {i.editionDate.toLocaleDateString('fr-DZ')}
                </TableCell>
                <TableCell>
                  {i.publication.type === 'PRESS' ? 'Presse' : 'Magazine'}
                </TableCell>
                <TableCell>
                  {i.accessClass === 'FREE' ? 'Gratuit' : 'Payant'}
                </TableCell>
                <TableCell>
                  {i.priceMinor === null
                    ? '—'
                    : (i.priceMinor / 100).toLocaleString('fr-DZ')}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{labels[i.status]}</Badge>
                </TableCell>
                <TableCell>{i.updatedAt.toLocaleDateString('fr-DZ')}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        Actions
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem asChild>
                        <Link href={`/administration/editions/${i.id}`}>
                          Modifier
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/administration/editions/${i.id}/apercu`}>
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
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Aucun numéro</EmptyTitle>
            <EmptyDescription>
              Modifiez les filtres ou créez un numéro.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <nav className="flex gap-3" aria-label="Pagination">
        {page > 1 && (
          <Button asChild variant="outline">
            <Link href={url(page - 1)}>Précédent</Link>
          </Button>
        )}
        {page * 20 < total && (
          <Button asChild variant="outline">
            <Link href={url(page + 1)}>Suivant</Link>
          </Button>
        )}
      </nav>
    </div>
  );
}
