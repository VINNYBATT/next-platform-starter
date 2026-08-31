'use client';

import { useMediaQuery } from './useMediaQuery';

/**
 * Single source of truth for `prefers-reduced-motion` across every motion
 * system in the app (Motion, GSAP, Three.js). CSS-driven animation already
 * respects it globally via the media query in app/globals.css; this hook is
 * for the JS-driven pieces (GSAP timelines, Three.js render loops, Motion
 * variants) that need to branch in code, not just shorten a transition.
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
