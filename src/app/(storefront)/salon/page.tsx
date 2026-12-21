import { fr, businessDate } from '@/lib/i18n/fr';
import Link from 'next/link';
import { Container } from '@/components/shared/design';
import { Button } from '@/components/ui/button';
import { Reader } from '@/components/reading/reader';
import { SalonLibrary, type SalonItem } from '@/components/reading/salon-library';
import { getCurrentUser } from '@/server/authorization';
import { getDb } from '@/server/db';
import { readingAccess } from '@/server/reading-access';

export const metadata = { title: 'Mon Salon' };
export default async function Page({ searchParams }: { searchParams: Promise<{ publication?: string; issue?: string; preview?: string }> }) {
  const query = await searchParams;
  const user = await getCurrentUser();
  const db = getDb();
  const [entitlements, progress, subscriptions, orders, favorites] = user ? await Promise.all([
    db.readingEntitlement.findMany({ where: { userId: user.id, publication: { status: 'PUBLISHED' } }, include: { publication: true, issue: true } }),
    db.readingProgress.findMany({ where: { userId: user.id, publication: { status: 'PUBLISHED' } }, include: { publication: true }, orderBy: { updatedAt: 'desc' } }),
    db.passSubscription.findMany({ where: { userId: user.id, startsAt: { lte: new Date() }, expiresAt: { gt: new Date() } }, orderBy: { expiresAt: 'desc' } }),
    db.purchaseOrder.count({ where: { userId: user.id } }),
    db.favorite.count({ where: { userId: user.id } }),
  ]) : [[], [], [], 0, 0] as const;
  const items = new Map<string, SalonItem>();
  for (const e of entitlements) {
    if (!e.publication || !e.publicationId) continue;
    const issueId = e.issueId || '';
    const key = `${e.publicationId}:${issueId}`;
    items.set(key, { id: e.publicationId, issueId, preview: false, title: e.publication.title, detail: `${e.publication.type === 'MAGAZINE' ? 'Magazine' : e.publication.type === 'PRESS' ? 'Journal' : 'Livre'}${e.issue ? ` · ${e.issue.editionLabel || e.issue.issueNumber}` : ''}` });
  }
  for (const p of progress) {
    const key = `${p.publicationId}:${p.issueId}`;
    if (!items.has(key)) items.set(key, { id: p.publicationId, issueId: p.issueId, preview: false, title: p.publication.title, detail: p.publication.type === 'MAGAZINE' ? 'Magazine' : p.publication.type === 'PRESS' ? 'Journal' : 'Livre' });
    const item = items.get(key)!;
    item.page = p.page;
    item.bookmarks = p.bookmarkPages;
  }
  const eligible: SalonItem[] = [];
  for (const item of items.values()) if (!('error' in await readingAccess(item.id, item.issueId, user?.id))) eligible.push(item);
  const selectedId = query.publication || progress.find(p => eligible.some(i => i.id === p.publicationId && i.issueId === p.issueId))?.publicationId || eligible[0]?.id;
  const selectedIssue = query.publication ? query.issue || '' : progress.find(p => p.publicationId === selectedId)?.issueId || eligible[0]?.issueId || '';
  const preview = query.preview === '1';
  const access = selectedId ? await readingAccess(selectedId, selectedIssue, user?.id, preview) : null;
  const selectedPublication = selectedId && access && !('error' in access) ? await db.publication.findUnique({ where: { id: selectedId }, select: { title: true, slug: true } }) : null;
  const selectedProgress = progress.find(p => p.publicationId === selectedId && p.issueId === selectedIssue);
  return <Container className="max-w-[1240px] py-7 pb-16">
    <header className="mb-[22px]">
      <div className="text-[11px] uppercase tracking-[.3em] text-champagne">Livres et magazines · Lecture</div>
      <h1 className="font-serif text-[clamp(38px,5vw,60px)] font-semibold leading-[1.02]">Mon Salon</h1>
      <p className="mb-0 mt-1 font-serif text-xl italic text-champagne">Reprenez là où vous vous êtes arrêté.</p>
    </header>
    <div className="grid min-w-0 grid-cols-1 gap-[18px] min-[861px]:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
      <SalonLibrary items={eligible} authenticated={!!user} selectedId={selectedId} selectedIssue={selectedIssue} selectedPreview={preview} pass={subscriptions[0] ? `${fr.passPlan[subscriptions[0].plan]} · actif jusqu’au ${businessDate(subscriptions[0].expiresAt)}` : undefined} />
      <div className="min-w-0">
        {selectedPublication && selectedId ? <Reader key={`${selectedId}:${selectedIssue}:${preview}`} embedded id={selectedId} issueId={selectedIssue} preview={preview} initial={selectedProgress?.page || 1} initialBookmarks={selectedProgress?.bookmarkPages || []} authenticated={!!user} title={selectedPublication.title} favoriteSlug={user ? selectedPublication.slug : undefined} favorite={!!(user && await db.favorite.findUnique({ where: { userId_publicationId: { userId: user.id, publicationId: selectedId } } }))} /> : <div className="flex min-h-[360px] flex-col items-start justify-center rounded-[20px] border border-wine bg-burgundy p-8"><h2 className="font-serif text-3xl">Votre prochaine lecture vous attend.</h2><p className="mt-3 text-rose">{selectedId ? 'Cette lecture n’est plus disponible avec vos accès actuels.' : 'Explorez les publications disponibles pour commencer.'}</p><Button asChild className="mt-5"><Link href="/comptoir">Découvrir Le Comptoir</Link></Button></div>}
      </div>
    </div>
    {user && <nav aria-label="Gestion du compte" className="mt-5 flex flex-wrap items-center gap-4 rounded-[20px] border border-wine bg-burgundy px-6 py-4 text-sm text-rose"><span>Mon compte</span><Link href="/compte" className="text-champagne underline">Paramètres et historique</Link><Link href="/pass" className="text-champagne underline">Mes Pass</Link><span>{favorites} favori(s) · {orders} commande(s)</span></nav>}
  </Container>;
}
