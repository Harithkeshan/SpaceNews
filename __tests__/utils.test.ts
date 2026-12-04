import {
  authorLine,
  cleanSummary,
  mergeUnique,
  pickRelated,
  timeAgo,
  typeLabel,
  wasUpdated,
} from '../src/features/articles/utils';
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

describe('typeLabel', () => {
  it('gives a singular name for each kind of story', () => {
    expect(typeLabel('articles')).toBe('Article');
    expect(typeLabel('blogs')).toBe('Blog');
    expect(typeLabel('reports')).toBe('Report');
  });
});

describe('authorLine', () => {
  it('joins the author names', () => {
    expect(authorLine([{name: 'Jane Doe'}, {name: 'John Roe'}], 'NASA')).toBe(
      'Jane Doe, John Roe',
    );
  });

  it('leaves out an author that is just the news site', () => {
    expect(authorLine([{name: 'NASA'}], 'NASA')).toBeNull();
    expect(authorLine([{name: 'nasa'}, {name: 'Jane Doe'}], 'NASA')).toBe('Jane Doe');
  });

  it('removes repeats and blanks, and handles missing authors', () => {
    expect(authorLine([{name: 'Jane'}, {name: ' Jane '}, {name: ''}], 'ESA')).toBe('Jane');
    expect(authorLine(undefined, 'ESA')).toBeNull();
    expect(authorLine([], 'ESA')).toBeNull();
  });
});

describe('wasUpdated', () => {
  const published = '2026-12-01T10:00:00Z';

  it('is true when the change came an hour or more later', () => {
    expect(wasUpdated(published, '2026-12-01T11:00:00Z')).toBe(true);
    expect(wasUpdated(published, '2026-12-03T10:00:00Z')).toBe(true);
  });

  it('is false for tiny edits, missing or invalid dates', () => {
    expect(wasUpdated(published, '2026-12-01T10:30:00Z')).toBe(false);
    expect(wasUpdated(published, undefined)).toBe(false);
    expect(wasUpdated(published, 'nope')).toBe(false);
  });
});

describe('pickRelated', () => {
  const items = [{id: 1}, {id: 2}, {id: 3}, {id: 4}, {id: 5}];

  it('leaves out the story being read', () => {
    expect(pickRelated(items, 2, 10).map(i => i.id)).toEqual([1, 3, 4, 5]);
  });

  it('keeps at most the limit, in order', () => {
    expect(pickRelated(items, 1, 3).map(i => i.id)).toEqual([2, 3, 4]);
  });
});
