// Single source of truth for colours, spacing, shapes and type sizes.
export const colors = {
  background: '#0B1020',
  surface: '#141B2E',
  surfaceAlt: '#1C2540',
  accent: '#FF7A45',
  accentSoft: '#FF7A4526',
  accentGlow: '#FF7A4512',
  onAccent: '#0B1020',
  textPrimary: '#F4F6FB',
  textSecondary: '#9AA4BF',
  border: '#26304D',
  error: '#FF5C5C',
  overlay: 'rgba(11,16,32,0.65)',
} as const;

export const spacing = {xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32} as const;

export const radius = {card: 16, input: 12, pill: 999} as const;

export const sizes = {minTouch: 44, thumb: 96, heroHeight: 220} as const;

// Chakra Petch. Each weight is its own file in android/app/src/main/assets/fonts,
// so a weight is chosen by family name and `fontWeight` is not used.
export const fonts = {
  regular: 'ChakraPetch-Regular',
  medium: 'ChakraPetch-Medium',
  semibold: 'ChakraPetch-SemiBold',
  bold: 'ChakraPetch-Bold',
} as const;

export const typography = {
  title: {fontFamily: fonts.bold, fontSize: 28},
  heading: {fontFamily: fonts.bold, fontSize: 20},
  cardTitle: {fontFamily: fonts.semibold, fontSize: 16},
  body: {fontFamily: fonts.regular, fontSize: 15, lineHeight: 22},
  small: {fontFamily: fonts.regular, fontSize: 13, lineHeight: 18},
  reading: {fontFamily: fonts.regular, fontSize: 17, lineHeight: 27},
  caption: {fontFamily: fonts.medium, fontSize: 12},
};

export const theme = {colors, spacing, radius, sizes, fonts, typography};
export type Theme = typeof theme;
