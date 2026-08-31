import type { ReactNode } from 'react';
import { OtherSideVisual } from '@/components/three/OtherSideVisual';

/**
 * Shared shell for the pre-login screens (Login/Register). The same brand
 * visual used on the Dashboard (§ signature experience) now also greets
 * people before they have an account — split layout on desktop (visual +
 * copy on the left, form on the right), stacked on mobile with the visual
 * as a modest-height strip above the form, matching the Dashboard's mobile
 * treatment.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-8rem)] md:grid-cols-2">
      <div className="relative flex flex-col justify-end p-6 md:p-10">
        <OtherSideVisual className="h-48 md:absolute md:inset-6 md:h-auto" />
        <div className="relative mt-4 md:mt-0 md:absolute md:bottom-10 md:left-10 md:right-10">
          <p className="text-lg font-bold text-ink md:text-2xl">See the game from the other side.</p>
          <p className="mt-1 text-sm text-ink-muted">Know their edge. Protect yours.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
