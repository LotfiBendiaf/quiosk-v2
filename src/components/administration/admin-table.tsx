import type { ReactNode } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function AdminPageHeader({ title, description, count, action }: { title: string; description: string; count?: number; action?: ReactNode }) {
  return <header className="flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-serif text-4xl">{title}</h1><p className="text-rose">{description}{count === undefined ? '' : ` · ${count} résultat${count > 1 ? 's' : ''}`}</p></div>{action}</header>;
}
export function AdminDataTable({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('overflow-x-auto rounded-[20px] border border-wine bg-burgundy [&_table]:min-w-[640px] [&_th]:px-4 [&_th]:text-[11px] [&_th]:uppercase [&_th]:tracking-wider [&_th]:text-rose [&_td]:min-w-0 [&_td]:px-4 [&_td]:py-4 [&_td]:align-middle [&_tr]:border-wine [&_tbody_tr]:min-h-14 [&_tbody_tr]:hover:bg-wine/25', className)}>{children}</div>;
}
export function AdminTablePagination({ page, total, pageSize = 20, href }: { page: number; total: number; pageSize?: number; href: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const first = total ? (page - 1) * pageSize + 1 : 0;
  const last = Math.min(page * pageSize, total);
  return <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 text-sm text-rose"><span>{first}–{last} sur {total} résultats · Page {page} sur {pages}</span><div className="flex gap-2">{page > 1 ? <Button asChild variant="outline" size="sm"><Link href={href(page - 1)}>Précédent</Link></Button> : <Button variant="outline" size="sm" disabled>Précédent</Button>}{page < pages ? <Button asChild variant="outline" size="sm"><Link href={href(page + 1)}>Suivant</Link></Button> : <Button variant="outline" size="sm" disabled>Suivant</Button>}</div></nav>;
}
export function AdminTableEmptyState({ children = 'Aucun résultat pour ces filtres.' }: { children?: ReactNode }) { return <p className="rounded-[20px] border border-wine bg-burgundy p-8 text-center text-rose">{children}</p>; }
