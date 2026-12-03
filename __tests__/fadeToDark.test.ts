import {layerOpacity} from '../src/shared/components/FadeToDark';

describe('layerOpacity', () => {
  it('stacks to the requested strength at the bottom', () => {
    [0.5, 0.8, 0.95].forEach(strength => {
      const alpha = layerOpacity(14, strength);
      const stacked = 1 - Math.pow(1 - alpha, 14);
      expect(stacked).toBeCloseTo(strength, 5);
    });
  });

  it('uses a lighter single layer when there are more layers', () => {
    expect(layerOpacity(20, 0.9)).toBeLessThan(layerOpacity(5, 0.9));
  });
});
