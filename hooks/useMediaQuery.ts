'use client';

import { useEffect, useState } from 'react';

/**
 * SSR-safe media query hook. Returns `false` on the server and during the
 * first client render to avoid a hydration mismatch, then updates.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    // Reading `window.matchMedia` is exactly the "subscribe to an external
    // system" case useEffect exists for — the immediate setState below just
    // syncs the initial value before the first change event can fire.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMatches(mql.matches);
    const listener = (event: MediaQueryListEvent) => setMatches(event.matches);
    mql.addEventListener('change', listener);
    return () => mql.removeEventListener('change', listener);
  }, [query]);

  return matches;
}

/** Convenience wrapper matching the design system's `md` breakpoint. */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 768px)');
}
