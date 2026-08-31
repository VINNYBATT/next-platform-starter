'use client';

import dynamic from 'next/dynamic';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/lib/utils';

// Three.js is only pulled into the bundle on routes that actually render
// this component (currently just the Dashboard) — ssr:false because
// WebGL needs a browser, and the fallback below reserves the exact layout
// space so nothing shifts when the chunk arrives.
const OtherSideScene = dynamic(() => import('./OtherSideScene'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-2xl bg-surface-raised" />,
});

export function OtherSideVisual({ className }: { className?: string }) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-border bg-surface', className)}>
      <OtherSideScene reducedMotion={reducedMotion} />
      {/* Ground-colored vignette so the scene reads as embedded, not a floating box. */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
    </div>
  );
}
