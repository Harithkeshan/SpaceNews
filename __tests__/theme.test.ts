import {fonts, typography} from '../src/shared/theme';

describe('typography', () => {
  it('gives every text style a Chakra Petch font family', () => {
    const families = Object.values(fonts) as string[];
    Object.values(typography).forEach(style => {
      expect(families).toContain(style.fontFamily);
    });
  });

  it('does not use fontWeight, because each weight is a separate font file', () => {
    Object.values(typography).forEach(style => {
      expect(style).not.toHaveProperty('fontWeight');
    });
  });
});
