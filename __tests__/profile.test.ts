import {
  accountLabel,
  countByType,
  fullName,
  initialOf,
  memberSince,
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
