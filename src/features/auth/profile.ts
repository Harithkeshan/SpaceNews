import type {ContentType, FavouriteItem} from '../articles/types';
import type {User} from './authApi';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const fullName = (user: User): string =>
  [user.firstName, user.lastName].filter(Boolean).join(' ');

export const initialOf = (user: User): string =>
  (user.firstName || user.username || '?').charAt(0).toUpperCase();

export const accountLabel = (user: User): string =>
  user.source === 'local' ? 'Account on this phone' : 'Demo account';

// "1 Dec 2026", or null when the date is missing or not valid.
export function memberSince(iso?: string): string | null {
  if (!iso) {
    return null;
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function countByType(
  items: Record<string, FavouriteItem>,
): Record<ContentType, number> {
  const counts: Record<ContentType, number> = {articles: 0, blogs: 0, reports: 0};
  Object.values(items).forEach(item => {
    counts[item.type] += 1;
  });
  return counts;
}

export const sourceCount = (items: Record<string, FavouriteItem>): number =>
  new Set(Object.values(items).map(i => i.news_site)).size;

// The news site saved most often; the first to reach the top count wins a tie.
export function topSource(items: Record<string, FavouriteItem>): string | null {
  const counts = new Map<string, number>();
  let best: string | null = null;
  Object.values(items).forEach(item => {
    const n = (counts.get(item.news_site) ?? 0) + 1;
    counts.set(item.news_site, n);
    if (best === null || n > (counts.get(best) ?? 0)) {
      best = item.news_site;
    }
  });
  return best;
}

// Most recently saved first. Favourites are stored in the order they were added.
export const recentFavourites = (
  items: Record<string, FavouriteItem>,
  limit = 6,
): FavouriteItem[] => Object.values(items).slice(-limit).reverse();

const DAY_MS = 24 * 60 * 60 * 1000;

// Day 1 is the day the account was created. Null when the date is unknown.
export function daysInOrbit(createdAt?: string, nowMs = Date.now()): number | null {
  if (!createdAt) {
    return null;
  }
  const created = Date.parse(createdAt);
  if (Number.isNaN(created)) {
    return null;
  }
  return Math.max(1, Math.floor((nowMs - created) / DAY_MS) + 1);
}
