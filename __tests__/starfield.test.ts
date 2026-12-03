import {makeStars} from '../src/shared/components/Starfield';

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
});
