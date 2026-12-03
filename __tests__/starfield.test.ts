import {driftDuration, makeStars} from '../src/shared/components/Starfield';

describe('makeStars', () => {
  it('gives the same sky every time for the same seed', () => {
    expect(makeStars(20, 3)).toEqual(makeStars(20, 3));
  });

  it('keeps every star inside the screen with a sensible size and brightness', () => {
    makeStars(100).forEach(star => {
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThanOrEqual(100);
      expect(star.y).toBeGreaterThanOrEqual(0);
      expect(star.y).toBeLessThanOrEqual(100);
      expect(star.size).toBeGreaterThanOrEqual(1);
      expect(star.size).toBeLessThanOrEqual(3);
      expect(star.opacity).toBeGreaterThan(0);
      expect(star.opacity).toBeLessThanOrEqual(1);
    });
  });

  it('marks only some stars as twinkling', () => {
    const twinkling = makeStars(48).filter(s => s.twinkle).length;
    expect(twinkling).toBeGreaterThan(0);
    expect(twinkling).toBeLessThan(48);
  });

  it('puts close stars in a separate, bigger depth layer than far stars', () => {
    const stars = makeStars(60);
    const near = stars.filter(s => s.depth === 1);
    const far = stars.filter(s => s.depth === 0);
    expect(near.length).toBeGreaterThan(0);
    expect(far.length).toBeGreaterThan(near.length);
    near.forEach(s => expect(s.size).toBeGreaterThanOrEqual(2));
    far.forEach(s => expect(s.size).toBeLessThanOrEqual(2));
  });

  it('only lets close stars twinkle, so far stars stay calm', () => {
    makeStars(60)
      .filter(s => s.twinkle)
      .forEach(s => expect(s.depth).toBe(1));
  });
});

describe('driftDuration', () => {
  it('takes longer to cross a taller screen at the same speed', () => {
    expect(driftDuration(800, 10)).toBe(80000);
    expect(driftDuration(1600, 10)).toBe(160000);
  });

  it('takes less time at a higher speed', () => {
    expect(driftDuration(800, 20)).toBeLessThan(driftDuration(800, 5));
  });
});
