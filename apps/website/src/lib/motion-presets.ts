import type { Variants } from 'motion/react';

export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export const motionPresets = {
  fadeUp: {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: EDITORIAL_EASE },
    },
  },
  fadeIn: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.45, ease: EDITORIAL_EASE },
    },
  },
  staggerChildren: {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  },
  imageReveal: {
    hidden: { opacity: 0, scale: 1.04 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.85, ease: EDITORIAL_EASE },
    },
  },
  clipPathReveal: {
    hidden: { clipPath: 'inset(0 0 100% 0)', opacity: 0 },
    visible: {
      clipPath: 'inset(0 0 0% 0)',
      opacity: 1,
      transition: { duration: 0.75, ease: EDITORIAL_EASE },
    },
  },
  textMaskReveal: {
    hidden: { y: '100%', opacity: 0 },
    visible: {
      y: '0%',
      opacity: 1,
      transition: { duration: 0.65, ease: EDITORIAL_EASE },
    },
  },
  cardHover: {
    rest: { y: 0 },
    hover: { y: -4, transition: { duration: 0.18, ease: EDITORIAL_EASE } },
  },
  navigationReveal: {
    hidden: { y: -12, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.35, ease: EDITORIAL_EASE } },
  },
  modalTransition: {
    hidden: { opacity: 0, scale: 0.97 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: EDITORIAL_EASE } },
    exit: { opacity: 0, scale: 0.98, transition: { duration: 0.15 } },
  },
  pageTransition: {
    hidden: { opacity: 0, y: 8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EDITORIAL_EASE } },
  },
  accordionExpansion: {
    collapsed: { opacity: 0, height: 0 },
    expanded: { opacity: 1, height: 'auto', transition: { duration: 0.25, ease: EDITORIAL_EASE } },
  },
} satisfies Record<string, Variants>;

export const GSAP_SCROLL_CONFIG = {
  horizontalGalleryDesktopMinWidth: 1024,
  pinnedStorytellingDesktopMinWidth: 1024,
  scrubSmoothness: 0.8,
} as const;
