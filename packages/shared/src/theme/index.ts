/**
 * Shared design tokens. One source for colour + spacing so the three
 * apps look like one product (the brand teal is #0F766E from the mockups).
 */
export const colors = {
  brand: '#0F766E',
  brandDark: '#0E5D56',
  bg: '#F8FAFC',
  card: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#64748B',
  textFaint: '#94A3B8',
  active: '#059669',
  neutral: '#475569',
  danger: '#E11D48',
  warnBg: '#FEF3C7',
  amber: '#D97706',
  violet: '#7C3AED',
  sky: '#0284C7',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
export const radius = { md: 12, lg: 16, pill: 9999 } as const;