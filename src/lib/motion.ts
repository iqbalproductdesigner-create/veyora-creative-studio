/**
 * Veyora Creative Studio — Unified Motion System (Single Source of Truth)
 * Menjaga seluruh landing page punya 1 karakter gerak: tenang, presisi, dan taktil.
 */

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const MOTION_DURATION = {
  fast: 0.28,
  base: 0.55,
  editorial: 0.72,
  slow: 1.0,
} as const;

export const MOTION_STAGGER = {
  tight: 0.05,
  base: 0.08,
  relaxed: 0.12,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.18,
} as const;
