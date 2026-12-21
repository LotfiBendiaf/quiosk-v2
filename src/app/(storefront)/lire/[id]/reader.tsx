'use client';
import { useEffect, useRef, useState } from 'react';
import { saveProgress } from './actions';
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
}: {
  id: string;
  issueId: string;
  preview: boolean;
  initial: number;
  authenticated: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<import('pdfjs-dist').PDFDocumentProxy | null>(
    null,
  );
  const [page, setPage] = useState(initial);
  const [zoom, setZoom] = useState(1);
  const [dark, setDark] = useState(false);
  const [error, setError] = useState('');
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [restored, setRestored] = useState(false);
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
  }, [id, issueId, preview]);
  useEffect(() => {
    if (!pdf || !canvas.current) return;
    let cancelled = false;
    let task: import('pdfjs-dist').RenderTask | undefined;
    (async () => {
      try {
      const sheet = await pdf.getPage(page);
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
    <div
      ref={frame}
      className={`min-h-screen p-4 ${dark ? 'bg-slate-950 text-white' : 'bg-stone-100 text-slate-900'}`}
    >
      <div className="mx-auto mb-4 flex max-w-5xl flex-wrap items-center gap-3">
        <button onClick={() => setPage(Math.max(1, page - 1))}>
          ← Précédente
        </button>
        <span>
          Page {page} / {pdf?.numPages || '…'}
        </span>
        <button
          onClick={() => setPage(Math.min(pdf?.numPages || page, page + 1))}
        >
          Suivante →
        </button>
        <button onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}>−</button>
        <span>{Math.round(zoom * 100)} %</span>
        <button onClick={() => setZoom(Math.min(3, zoom + 0.25))}>+</button>
        <button onClick={() => setDark(!dark)}>
          Mode {dark ? 'clair' : 'sombre'}
        </button>
        <button onClick={() => frame.current?.requestFullscreen()}>
          Plein écran
        </button>
        {
          <button
            onClick={() => {
              setBookmarks((current) => [...new Set([...current, page])]);
              if (!preview && authenticated && pdf)
                void saveProgress(id, issueId, page, true, pdf.numPages);
            }}
          >
            Marquer cette page
          </button>
        }
      </div>
      {error ? (
        <p>{error}</p>
      ) : (
        <canvas ref={canvas} className="mx-auto max-w-full shadow-xl" />
      )}
    </div>
  );
}
