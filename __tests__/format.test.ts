import {formatDate, formatDateTime} from '../src/shared/format';

// Built from local parts so the tests pass in any time zone.
const local = (h = 0, m = 0) => new Date(2026, 11, 4, h, m).toISOString();

describe('formatDate', () => {
  it('writes the day, short month and year', () => {
    expect(formatDate(local(12))).toBe('4 Dec 2026');
  });

  it('gives null for a missing or invalid date', () => {
    expect(formatDate(undefined)).toBeNull();
    expect(formatDate(null)).toBeNull();
    expect(formatDate('')).toBeNull();
    expect(formatDate('not a date')).toBeNull();
  });
});

describe('formatDateTime', () => {
  it('adds the time with leading zeros', () => {
    expect(formatDateTime(local(5, 7))).toBe('4 Dec 2026, 05:07');
    expect(formatDateTime(local(18, 30))).toBe('4 Dec 2026, 18:30');
  });

  it('gives null for a bad date', () => {
    expect(formatDateTime('nope')).toBeNull();
    expect(formatDateTime(undefined)).toBeNull();
  });
});
