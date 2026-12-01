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
