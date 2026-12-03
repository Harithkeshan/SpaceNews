import {pad2, splitCountdown} from '../src/features/launches/countdown';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

describe('splitCountdown', () => {
  it('splits the time left into days, hours, minutes and seconds', () => {
    const now = Date.UTC(2026, 11, 2, 12, 0, 0);
    const target = now + 2 * DAY + 4 * HOUR + 12 * MINUTE + 9 * SECOND;
    expect(splitCountdown(target, now)).toEqual({
      days: 2,
      hours: 4,
      minutes: 12,
      seconds: 9,
      done: false,
    });
  });

  it('rounds down part of a second', () => {
    expect(splitCountdown(1999, 0).seconds).toBe(1);
  });

  it('is done when the time has passed or is exactly now', () => {
    expect(splitCountdown(1000, 5000).done).toBe(true);
    expect(splitCountdown(5000, 5000).done).toBe(true);
  });

  it('treats an invalid time as done instead of showing NaN', () => {
    expect(splitCountdown(Number.NaN, 0).done).toBe(true);
  });
});

describe('pad2', () => {
  it('adds a leading zero to single digits only', () => {
    expect(pad2(0)).toBe('00');
    expect(pad2(7)).toBe('07');
    expect(pad2(12)).toBe('12');
    expect(pad2(100)).toBe('100');
  });
});
