/**
 * Veyora Creative Studio — Unified Motion System (Single Source of Truth)
 * Menjaga seluruh landing page punya 1 karakter gerak: tenang, presisi, dan taktil.
 */

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const MOTION_DURATION = {
  fast: 0.24,
  base: 0.5,
  editorial: 0.68,
  slow: 0.95,
} as const;

export const MOTION_STAGGER = {
  tight: 0.04,
  base: 0.07,
  relaxed: 0.11,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.08,
} as const;
