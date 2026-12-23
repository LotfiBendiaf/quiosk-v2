export type GuestProgress = {
  publicationId: string;
  issueId: string;
  preview: boolean;
  page: number;
  totalPages: number;
  lastRead: string;
  bookmarks: number[];
  dark: boolean;
  zoom: number;
};
const key = 'quiosk:guest-reading:v2';
const valid = (p: unknown): p is GuestProgress => {
  if (!p || typeof p !== 'object') return false;
  const x = p as Record<string, unknown>;
  return (
    typeof x.publicationId === 'string' &&
    x.publicationId.length > 0 &&
    x.publicationId.length <= 100 &&
    typeof x.issueId === 'string' &&
    x.issueId.length <= 100 &&
    typeof x.preview === 'boolean' &&
    Number.isSafeInteger(x.page) &&
    Number(x.page) >= 1 &&
    Number.isSafeInteger(x.totalPages) &&
    Number(x.totalPages) >= Number(x.page) &&
    Number(x.totalPages) <= 100000 &&
    typeof x.lastRead === 'string' &&
    !Number.isNaN(Date.parse(x.lastRead)) &&
    Array.isArray(x.bookmarks) &&
    x.bookmarks.length <= 100 &&
    x.bookmarks.every(
      (b: unknown) =>
        Number.isSafeInteger(b) &&
        Number(b) >= 1 &&
        Number(b) <= Number(x.totalPages),
    ) &&
    typeof x.dark === 'boolean' &&
    typeof x.zoom === 'number' &&
    x.zoom >= 0.5 &&
    x.zoom <= 3
  );
};
export function readGuestProgress(): GuestProgress[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.filter(valid).slice(0, 100) : [];
  } catch {
    return [];
  }
}
export function writeGuestProgress(entry: GuestProgress) {
  try {
    if (!valid(entry)) return;
    const list = readGuestProgress().filter(
      (p) =>
        !(
          p.publicationId === entry.publicationId &&
          p.issueId === entry.issueId &&
          p.preview === entry.preview
        ),
    );
    localStorage.setItem(key, JSON.stringify([entry, ...list].slice(0, 100)));
    window.dispatchEvent(new Event('quiosk:reading-updated'));
  } catch {
    /* Storage unavailable. */
  }
}
export function clearGuestProgress(
  synchronized: Pick<GuestProgress, 'publicationId' | 'issueId' | 'preview'>[],
) {
  try {
    const remaining = readGuestProgress().filter(
      (entry) =>
        !synchronized.some(
          (item) =>
            item.publicationId === entry.publicationId &&
            item.issueId === entry.issueId &&
            item.preview === entry.preview,
        ),
    );
    localStorage.setItem(key, JSON.stringify(remaining));
    window.dispatchEvent(new Event('quiosk:reading-updated'));
  } catch {}
}
