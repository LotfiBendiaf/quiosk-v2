'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { readGuestProgress } from './guest-progress';
import { describeGuestProgress, synchronizeGuestProgress } from '@/app/(storefront)/salon/guest-actions';
import { clearGuestProgress } from './guest-progress';
export type SalonItem = { id: string; issueId: string; preview: boolean; title: string; detail: string; page?: number; totalPages?: number; bookmarks?: number[]; lastRead?: string };
export function SalonLibrary({ items, authenticated, selectedId, selectedIssue, selectedPreview, pass }: { items: SalonItem[]; authenticated: boolean; selectedId?: string; selectedIssue: string; selectedPreview: boolean; pass?: string }) {
  const router = useRouter();
  const [local, setLocal] = useState<SalonItem[]>([]);
  const [message, setMessage] = useState('');
  useEffect(() => {
    let active = true;
    const load = () => { void describeGuestProgress(readGuestProgress()).then(value => { if (active) { if (!selectedId && value[0]) router.replace(`/salon?${new URLSearchParams({ publication: value[0].publicationId, ...(value[0].issueId ? { issue: value[0].issueId } : {}), ...(value[0].preview ? { preview: '1' } : {}) })}`); setLocal(value.map(p => ({ id: p.publicationId, issueId: p.issueId, preview: p.preview, title: p.title, detail: p.preview ? 'Extrait' : 'Lecture récente', page: p.page, totalPages: p.totalPages, bookmarks: p.bookmarks, lastRead: p.lastRead }))); } }); };
    load(); window.addEventListener('quiosk:reading-updated', load);
    return () => { active = false; window.removeEventListener('quiosk:reading-updated', load); };
  }, [router, selectedId]);
  const merged = new Map<string, SalonItem>();
  for (const item of [...local, ...items]) merged.set(`${item.id}:${item.issueId}:${item.preview}`, item);
  const visible = [...merged.values()];
  const href = (item: SalonItem) => `/salon?${new URLSearchParams({ publication: item.id, ...(item.issueId ? { issue: item.issueId } : {}), ...(item.preview ? { preview: '1' } : {}) })}`;
  return <section className="min-w-0 rounded-[20px] border border-wine bg-burgundy p-6">
    <h2 className="font-serif text-[28px] font-semibold">Ma bibliothèque</h2>
    {pass && <p className="mt-2 text-sm text-rose">Pass {pass} · selon le catalogue éligible.</p>}
    {visible.length === 0 && <p className="my-5 text-sm text-rose">Aucune lecture pour le moment.</p>}
    {visible.map(item => {
      const selected = selectedId === item.id && selectedIssue === item.issueId && selectedPreview === item.preview;
      const percent = item.totalPages && item.page ? Math.min(100, Math.round(item.page / item.totalPages * 100)) : undefined;
      return <div key={`${item.id}:${item.issueId}:${item.preview}`} className="flex min-w-0 items-center gap-3 border-t border-wine py-3">
        <div className="min-w-0 flex-1"><b className="block break-words font-serif text-[19px] font-semibold leading-tight">{item.title}</b><span className="text-sm text-rose">{item.detail}{percent !== undefined ? ` · ${percent} %` : item.page ? ` · page ${item.page}` : ''}</span>
          {percent !== undefined && <div role="progressbar" aria-label={`Progression de ${item.title}`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mb-[14px] mt-[6px] h-[10px] overflow-hidden rounded-full bg-wine"><div className="h-full bg-[image:var(--progress-gradient)]" style={{ width: `${percent}%` }} /></div>}
        </div><Button asChild size="sm" variant={selected ? 'default' : 'outline'}><Link href={href(item)} scroll={false}>Lire</Link></Button>
      </div>;
    })}
    <div className="flex items-center gap-3 border-t border-wine py-3"><span className="min-w-0 flex-1 text-sm text-rose">Besoin d’autre chose ?</span><Button asChild variant="outline" size="sm"><Link href="/comptoir">Comptoir</Link></Button></div>
    {!authenticated && <p className="mt-4 text-xs text-rose">Retrouvez vos lectures sur tous vos appareils : <Link className="text-champagne underline" href="/inscription">créer un compte</Link>.</p>}
    {authenticated && local.some(p => !p.preview) && <Button variant="outline" size="sm" className="mt-3" onClick={async () => { const result = await synchronizeGuestProgress(readGuestProgress()); clearGuestProgress(result.synchronized); setMessage(`${result.imported} lecture(s) synchronisée(s).`); router.refresh(); }}>Synchroniser mes lectures locales</Button>}
    {message && <p role="status" className="mt-2 text-sm text-rose">{message}</p>}
  </section>;
}
