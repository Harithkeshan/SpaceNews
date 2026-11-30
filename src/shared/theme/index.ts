// Single source of truth for colours, spacing, shapes and type sizes.
export const colors = {
  background: '#0B1020',
  surface: '#141B2E',
  surfaceAlt: '#1C2540',
  accent: '#FF7A45',
  accentSoft: '#FF7A4526',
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

export const typography = {
  title: {fontSize: 28, fontWeight: '800' as const},
  heading: {fontSize: 20, fontWeight: '700' as const},
  cardTitle: {fontSize: 16, fontWeight: '700' as const},
  body: {fontSize: 15, fontWeight: '400' as const, lineHeight: 22},
  caption: {fontSize: 12, fontWeight: '500' as const},
};

export const theme = {colors, spacing, radius, sizes, typography};
export type Theme = typeof theme;
