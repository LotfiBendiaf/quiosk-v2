'use client';
import { useEffect, useRef, useState } from 'react';
import { saveProgress } from '@/app/(storefront)/lire/[id]/actions';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { toggleFavorite } from '@/server/favorites';
import { useRouter } from 'next/navigation';
import {
  readGuestProgress,
  writeGuestProgress,
} from '@/components/reading/guest-progress';
export function Reader({
  id,
  issueId,
  preview,
  initial,
  authenticated,
  title = 'Lecture',
  embedded = false,
  initialBookmarks = [],
  favorite = false,
  favoriteSlug,
}: {
  id: string;
  issueId: string;
  preview: boolean;
  initial: number;
  authenticated: boolean;
  title?: string;
  embedded?: boolean;
  initialBookmarks?: number[];
  favorite?: boolean;
  favoriteSlug?: string;
}) {
  const router = useRouter();
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<import('pdfjs-dist').PDFDocumentProxy | null>(
    null,
  );
  const [page, setPage] = useState(initial);
  const [zoom, setZoom] = useState(1);
  const [dark, setDark] = useState(false);
  const [error, setError] = useState('');
  const [bookmarks, setBookmarks] = useState<number[]>(initialBookmarks);
  const [restored, setRestored] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    const saved =
      authenticated && !preview
        ? undefined
        : readGuestProgress().find(
            (p) =>
              p.publicationId === id &&
              p.issueId === issueId &&
              p.preview === preview,
          );
    if (saved) {
      const marked = Number(
        new URL(window.location.href).hash.replace('#page=', ''),
      );
      queueMicrotask(() =>
        setPage(
          Number.isSafeInteger(marked) && saved.bookmarks.includes(marked)
            ? marked
            : saved.page,
        ),
      );
      queueMicrotask(() => {
        setZoom(saved.zoom);
        setDark(saved.dark);
        setBookmarks(saved.bookmarks);
      });
    }
    queueMicrotask(() => setRestored(true));
  }, [id, issueId, preview, authenticated]);
  useEffect(() => {
    let active = true;
    let loading: import('pdfjs-dist').PDFDocumentLoadingTask | undefined;
    let document: import('pdfjs-dist').PDFDocumentProxy | undefined;
    (async () => {
      try {
        const lib = await import('pdfjs-dist');
        if (!active) return;
        lib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        loading = lib.getDocument({
          url: `/api/media/document/${id}?${new URLSearchParams({ ...(issueId ? { issue: issueId } : {}), ...(preview ? { preview: '1' } : {}) })}`,
          disableRange: true,
          disableStream: true,
        });
        document = await loading.promise;
        if (active) { setError(''); setPdf(document); }
        else void document.cleanup();
      } catch {
        if (active) setError('Erreur de chargement du document.');
      }
    })();
    return () => {
      active = false;
      void loading?.destroy();
      if (document) void document.cleanup();
    };
  }, [id, issueId, preview, retry]);
  useEffect(() => {
    if (!pdf || !canvas.current) return;
    let cancelled = false;
    let task: import('pdfjs-dist').RenderTask | undefined;
    (async () => {
      try {
      const sheet = await pdf.getPage(Math.min(page, pdf.numPages));
      if (cancelled) return;
      const viewport = sheet.getViewport({ scale: zoom * 1.4 });
      const el = canvas.current!;
      el.width = viewport.width;
      el.height = viewport.height;
      task = sheet.render({
        canvas: el,
        canvasContext: el.getContext('2d')!,
        viewport,
      });
      await task.promise;
      } catch (cause) {
        if (!cancelled && !(cause instanceof Error && cause.name === 'RenderingCancelledException')) setError('Page indisponible.');
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, page, zoom]);
  useEffect(() => {
    if (!preview && pdf && authenticated)
      void saveProgress(id, issueId, page, false, pdf.numPages);
  }, [id, issueId, page, preview, pdf, authenticated]);
  useEffect(() => {
    if (!pdf || !restored || (authenticated && !preview)) return;
    const safePage = Math.min(page, pdf.numPages);
    if (safePage !== page) {
      queueMicrotask(() => setPage(safePage));
      return;
    }
    writeGuestProgress({
      publicationId: id,
      issueId,
      preview,
      page,
      totalPages: pdf.numPages,
      lastRead: new Date().toISOString(),
      bookmarks,
      dark,
      zoom,
    });
  }, [
    id,
    issueId,
    preview,
    page,
    pdf,
    bookmarks,
    dark,
    zoom,
    restored,
    authenticated,
  ]);
  return (
    <div ref={frame} className={`${embedded ? '' : 'min-h-screen'} min-w-0 overflow-hidden rounded-[20px] border border-wine bg-burgundy text-ivory`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-wine px-[22px] py-[14px]">
        <h2 className="min-w-0 flex-1 font-serif text-[22px] font-semibold leading-tight">{title}</h2>
        <Button variant="outline" size="sm" onClick={() => setZoom(Math.max(0.5, zoom - 0.25))} aria-label="Réduire le zoom">A−</Button>
        <Button variant="outline" size="sm" onClick={() => setZoom(Math.min(3, zoom + 0.25))} aria-label="Augmenter le zoom">A+</Button>
        <Button variant={dark ? 'default' : 'outline'} size="sm" onClick={() => setDark(!dark)}>Mode nuit</Button>
        {favoriteSlug && <Button variant={favorite ? 'default' : 'outline'} size="sm" onClick={async () => { const form = new FormData(); form.set('slug', favoriteSlug); await toggleFavorite(form); router.refresh(); }}>Favoris</Button>}
        <Button variant={bookmarks.includes(page) ? 'default' : 'outline'} size="sm" onClick={() => {
          setBookmarks(current => current.includes(page) ? current : [...current, page]);
          if (!preview && authenticated && pdf) void saveProgress(id, issueId, page, true, pdf.numPages);
        }}>Marquer</Button>
        <Button variant="outline" size="sm" onClick={() => frame.current?.requestFullscreen()}>Plein écran</Button>
      </div>
      {bookmarks.length > 0 && <div className="flex flex-wrap gap-2 border-b border-wine px-[22px] py-2 text-xs text-rose">Marque-pages : {bookmarks.map(n => <Button key={n} variant="outline" size="sm" onClick={() => setPage(n)}>Page {n}</Button>)}</div>}
      <div className="min-h-[360px] max-w-full overflow-auto p-4 sm:p-8" style={{ background: dark ? '#120a0d' : '#f6ece2' }}>
        {error ? <div className="mx-auto max-w-md text-center text-[#2b1a1e]"><p>{error}</p><Button className="mt-4" onClick={() => { setError(''); setPdf(null); setRetry(n => n + 1); }}>Réessayer</Button></div> : <>
          {!pdf && <p className="text-center text-[#2b1a1e]">Chargement du document…</p>}
          <canvas ref={canvas} className="mx-auto max-w-none shadow-xl" aria-label={`Page ${page} du document`} />
        </>}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-wine px-[22px] py-[14px]">
        <Button variant="outline" size="sm" disabled={page <= 1 || !pdf} onClick={() => setPage(page - 1)}>Précédent</Button>
        <span className="min-w-0 flex-1 text-center text-sm text-rose">Page {Math.min(page, pdf?.numPages || page)} sur {pdf?.numPages || '…'}{preview ? ' · extrait' : ''}</span>
        {preview && <><Button asChild size="sm"><Link href={`/publications/${id}`}>Acheter</Link></Button><Button asChild variant="outline" size="sm"><Link href="/pass">Voir le Pass</Link></Button></>}
        <Button variant="outline" size="sm" disabled={!pdf || page >= pdf.numPages} onClick={() => setPage(page + 1)}>Suivant</Button>
      </div>
    </div>
  );
}
