import {
  accountLabel,
  countByType,
  fullName,
  initialOf,
  memberSince,
  rankFor,
  recentFavourites,
  sourceCount,
  topSource,
  daysInOrbit,
} from '../src/features/auth/profile';
import type {FavouriteItem} from '../src/features/articles/types';

const item = (id: number, type: FavouriteItem['type']): FavouriteItem => ({
  id,
  type,
  title: `t${id}`,
  image_url: '',
  news_site: 's',
  published_at: '2026-01-01T00:00:00Z',
  summary: '',
});

describe('profile helpers', () => {
  it('builds the full name and skips a missing last name', () => {
    expect(fullName({id: 1, username: 'e', firstName: 'Emily', lastName: 'Johnson'})).toBe(
      'Emily Johnson',
    );
    expect(fullName({id: 2, username: 'a', firstName: 'Ada'})).toBe('Ada');
  });

  it('uses the first letter of the name, in capitals, as the avatar initial', () => {
    expect(initialOf({id: 1, username: 'ada', firstName: 'ada'})).toBe('A');
    expect(initialOf({id: 2, username: 'zed', firstName: ''})).toBe('Z');
  });

  it('tells local and demo accounts apart', () => {
    expect(accountLabel({id: 1, username: 'a', firstName: 'A', source: 'local'})).toBe(
      'Account on this phone',
    );
    expect(accountLabel({id: 2, username: 'e', firstName: 'E', source: 'demo'})).toBe(
      'Demo account',
    );
  });

  it('formats the member-since date and ignores bad values', () => {
    expect(memberSince('2026-12-01T10:00:00.000Z')).toBe('1 Dec 2026');
    expect(memberSince(undefined)).toBeNull();
    expect(memberSince('not a date')).toBeNull();
  });

  it('counts favourites by content type', () => {
    const items = {
      'articles:1': item(1, 'articles'),
      'articles:2': item(2, 'articles'),
      'blogs:1': item(1, 'blogs'),
    };
    expect(countByType(items)).toEqual({articles: 2, blogs: 1, reports: 0});
    expect(countByType({})).toEqual({articles: 0, blogs: 0, reports: 0});
  });
});

describe('crew rank', () => {
  it('starts as a Cadet with progress towards Pilot', () => {
    expect(rankFor(0)).toEqual({name: 'Cadet', next: 'Pilot', progress: 0, remaining: 3});
    expect(rankFor(1).remaining).toBe(2);
    expect(rankFor(1).progress).toBeCloseTo(1 / 3);
  });

  it('moves up exactly at each threshold', () => {
    expect(rankFor(2).name).toBe('Cadet');
    expect(rankFor(3).name).toBe('Pilot');
    expect(rankFor(8).name).toBe('Navigator');
    expect(rankFor(15).name).toBe('Commander');
    expect(rankFor(30).name).toBe('Flight Director');
  });

  it('shows full progress and no next rank at the top', () => {
    expect(rankFor(99)).toEqual({
      name: 'Flight Director',
      next: null,
      progress: 1,
      remaining: 0,
    });
  });

  it('treats a negative count as zero', () => {
    expect(rankFor(-4).name).toBe('Cadet');
  });
});

describe('favourite insights', () => {
  const fav = (id: number, site: string): FavouriteItem => ({...item(id, 'articles'), news_site: site});
  const items = {
    'articles:1': fav(1, 'NASA'),
    'articles:2': fav(2, 'ESA'),
    'articles:3': fav(3, 'ESA'),
    'articles:4': fav(4, 'NASA'),
    'articles:5': fav(5, 'ESA'),
  };

  it('counts the different sources', () => {
    expect(sourceCount(items)).toBe(2);
    expect(sourceCount({})).toBe(0);
  });

  it('finds the most saved source', () => {
    expect(topSource(items)).toBe('ESA');
    expect(topSource({})).toBeNull();
  });

  it('lets the first source to reach the top count win a tie', () => {
    const tie = {'articles:1': fav(1, 'NASA'), 'articles:2': fav(2, 'ESA')};
    expect(topSource(tie)).toBe('NASA');
  });

  it('lists the newest saved stories first and respects the limit', () => {
    expect(recentFavourites(items, 3).map(i => i.id)).toEqual([5, 4, 3]);
    expect(recentFavourites({}, 3)).toEqual([]);
  });
});

describe('days in orbit', () => {
  const created = '2026-12-01T10:00:00.000Z';
  const at = (iso: string) => Date.parse(iso);

  it('counts the sign-up day as day 1', () => {
    expect(daysInOrbit(created, at('2026-12-01T23:00:00.000Z'))).toBe(1);
  });

  it('adds one per full day', () => {
    expect(daysInOrbit(created, at('2026-12-02T10:00:00.000Z'))).toBe(2);
    expect(daysInOrbit(created, at('2026-12-04T09:00:00.000Z'))).toBe(3);
  });

  it('never goes below day 1, even if the clock is behind', () => {
    expect(daysInOrbit(created, at('2026-11-30T00:00:00.000Z'))).toBe(1);
  });

  it('is null when the date is missing or not valid', () => {
    expect(daysInOrbit(undefined)).toBeNull();
    expect(daysInOrbit('not a date')).toBeNull();
  });
});
