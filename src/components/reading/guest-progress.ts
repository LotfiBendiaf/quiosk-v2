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
const key = 'quiosk:guest-reading:v1';
export function readGuestProgress(): GuestProgress[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value.slice(0, 100) : [];
  } catch {
    return [];
  }
}
export function writeGuestProgress(entry: GuestProgress) {
  try {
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
export function clearGuestProgress() {
  try {
    localStorage.removeItem(key);
    window.dispatchEvent(new Event('quiosk:reading-updated'));
  } catch {}
}
