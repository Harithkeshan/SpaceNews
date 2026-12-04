import {cleanSummary, mergeUnique, timeAgo} from '../src/features/articles/utils';
import type {Article} from '../src/features/articles/types';

const make = (id: number): Article => ({
  id,
  title: `t${id}`,
  url: '',
  image_url: '',
  news_site: 'S',
  summary: '',
  published_at: '2026-01-01T00:00:00Z',
});

describe('timeAgo', () => {
  const now = new Date('2026-11-30T12:00:00Z');
  it('formats minutes, hours and days', () => {
    expect(timeAgo('2026-11-30T11:55:00Z', now)).toBe('5 min ago');
    expect(timeAgo('2026-11-30T10:00:00Z', now)).toBe('2h ago');
    expect(timeAgo('2026-11-27T12:00:00Z', now)).toBe('3d ago');
  });
  it('handles very recent and invalid dates', () => {
    expect(timeAgo('2026-11-30T11:59:50Z', now)).toBe('just now');
    expect(timeAgo('not a date', now)).toBe('');
  });
});

describe('mergeUnique (infinite scroll without duplicates)', () => {
  it('appends new items in order', () => {
    expect(mergeUnique([make(1), make(2)], [make(3)]).map(a => a.id)).toEqual([1, 2, 3]);
  });
  it('drops items that are already in the list', () => {
    const merged = mergeUnique([make(1), make(2)], [make(2), make(3), make(3)]);
    expect(merged.map(a => a.id)).toEqual([1, 2, 3]);
  });
});

describe('cleanSummary', () => {
  it('turns line breaks and repeated spaces into single spaces', () => {
    expect(cleanSummary('  A   long\n\nsummary \t here  ')).toBe(
      'A long summary here',
    );
  });

  it('gives an empty string for missing or blank text', () => {
    expect(cleanSummary(undefined)).toBe('');
    expect(cleanSummary(null)).toBe('');
    expect(cleanSummary('   \n ')).toBe('');
  });
});
