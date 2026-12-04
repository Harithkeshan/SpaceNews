import type {Article, ContentType} from './types';

export const PAGE_SIZE = 10;
// How many "more from this source" stories Details shows.
export const RELATED_LIMIT = 4;

// "5 min ago", "2h ago", "3d ago", or a short date for older items.
export function timeAgo(iso: string, now: Date = new Date()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) {
    return '';
  }
  const seconds = Math.max(0, Math.floor((now.getTime() - then) / 1000));
  if (seconds < 60) {
    return 'just now';
  }
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return `${days}d ago`;
  }
  return new Date(iso).toDateString().slice(4);
}

// Appends a new page without ever repeating an id that is already in the list.
export function mergeUnique(existing: Article[], incoming: Article[]): Article[] {
  const seen = new Set(existing.map(a => a.id));
  const fresh = incoming.filter(a => {
    if (seen.has(a.id)) {
      return false;
    }
    seen.add(a.id);
    return true;
  });
  return [...existing, ...fresh];
}

// Makes an API summary safe to show in a card: line breaks and repeated
// spaces become single spaces, and missing text becomes an empty string.
export function cleanSummary(text?: string | null): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

const TYPE_LABELS: Record<ContentType, string> = {
  articles: 'Article',
  blogs: 'Blog',
  reports: 'Report',
};

export const typeLabel = (type: ContentType): string => TYPE_LABELS[type];

// "Jane Doe, John Roe". Names that only repeat the news site (many stories are
// "by NASA" on NASA) are left out, so this is null when there is nothing new.
export function authorLine(
  authors: {name: string}[] | undefined,
  site: string,
): string | null {
  const names = Array.from(
    new Set((authors ?? []).map(a => a.name.trim()).filter(Boolean)),
  ).filter(name => name.toLowerCase() !== site.trim().toLowerCase());
  return names.length > 0 ? names.join(', ') : null;
}

// True when a story was changed at least an hour after it was published.
export function wasUpdated(published: string, updated?: string): boolean {
  if (!updated) {
    return false;
  }
  const gap = new Date(updated).getTime() - new Date(published).getTime();
  return Number.isFinite(gap) && gap >= 60 * 60 * 1000;
}

// Related stories: everything except the one being read, at most `limit`.
export function pickRelated<T extends {id: number}>(
  items: T[],
  excludeId: number,
  limit: number,
): T[] {
  return items.filter(item => item.id !== excludeId).slice(0, limit);
}
