export const BRAND_PALETTE = {
  midnightBlue: '#10243A',
  warmIvory: '#F7F4ED',
  mutedSand: '#D9C8A7',
  seaTeal: '#4C8C8A',
  charcoal: '#252B31',
  white: '#FFFFFF',
} as const;

export const MOTION_TIMINGS = {
  microMs: 180,
  revealMs: 650,
  easing: [0.16, 1, 0.3, 1] as const,
} as const;

export type BrandPalette = typeof BRAND_PALETTE;
