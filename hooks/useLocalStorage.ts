'use client';

import { useEffect, useState } from 'react';

/**
 * Persists a piece of client-only UI state (e.g. a dismissed banner, a
 * remembered filter). Not for anything that needs to survive across
 * devices or be visible server-side — that belongs in the database via
 * the services layer instead.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      // `window.localStorage` doesn't exist during SSR, so this has to be
      // an effect (external-system read), not a useState lazy initializer.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored !== null) setValue(JSON.parse(stored) as T);
    } catch {
      // Ignore — fall back to initialValue.
    } finally {
      setHydrated(true);
    }
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable (private mode, quota) — silently no-op.
    }
  }, [key, value, hydrated]);

  return [value, setValue] as const;
}
