'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Play Planner signature animation (MASTER PROMPT "Play Planner Signature
 * Animation"). Mounted only while a plan request is in flight — the parent
 * unmounts it the instant real results arrive, so this never claims to be
 * "done" before the actual analysis is. The stages are not decorative: they
 * are the real pipeline `services/planner.service.ts` runs — provider fetch
 * → per-game RTP/statistics → Monte Carlo simulation → Risk Guard → ranked
 * output — this is a visualization of what is actually happening, not a
 * generic spinner.
 *
 * Because the real request is usually sub-second, the sequence loops
 * (GSAP timeline, repeat: -1) for as long as it stays mounted rather than
 * playing once and stopping — so it never implies completion prematurely.
 */
const STAGES = [
  'INPUT',
  'MARKET DATA',
  'GAME ANALYSIS',
  'STATISTICAL MODEL',
  'SIMULATION',
  'RISK ENGINE',
  'FINAL ANALYSIS',
] as const;

export function AnalysisSequence({ active }: { active: boolean }) {
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!active || reducedMotion) return;

    const nodes = nodeRefs.current.filter((n): n is HTMLDivElement => !!n);
    const lines = lineRefs.current.filter((l): l is HTMLDivElement => !!l);
    if (nodes.length === 0) return;

    gsap.set(nodes, { scale: 0.94, opacity: 0.35 });
    gsap.set(lines, { scaleX: 0, transformOrigin: 'left center' });

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });

    STAGES.forEach((_, index) => {
      tl.to(
        nodes[index]!,
        { scale: 1, opacity: 1, duration: 0.22, ease: 'power2.out' },
        index === 0 ? 0 : '-=0.05',
      );
      if (lines[index]) {
        tl.to(lines[index]!, { scaleX: 1, duration: 0.24, ease: 'power2.inOut' }, '<0.05');
      }
      tl.to(nodes[index]!, { opacity: 0.55, duration: 0.18, ease: 'power1.out' }, '+=0.16');
    });

    return () => {
      tl.kill();
    };
  }, [active, reducedMotion]);

  if (!active) return null;

  if (reducedMotion) {
    return (
      <div className="rounded-xl border border-border bg-surface p-5 text-sm text-ink-muted" role="status">
        Analyzing — running provider data, statistics, simulation and risk checks…
      </div>
    );
  }

  return (
    <div
      className="rounded-xl border border-border bg-surface p-5"
      role="status"
      aria-label="Running analysis pipeline"
    >
      <div className="flex items-center gap-0 overflow-x-auto sm:gap-0">
        {STAGES.map((stage, index) => (
          <div key={stage} className="flex shrink-0 items-center last:flex-1">
            <div className="flex flex-col items-center gap-2">
              <div
                ref={(el) => {
                  nodeRefs.current[index] = el;
                }}
                className="h-2.5 w-2.5 rounded-full bg-edge"
              />
              <span className="w-20 text-center text-[9px] font-semibold uppercase tracking-wide text-ink-faint">
                {stage}
              </span>
            </div>
            {index < STAGES.length - 1 && (
              <div className="mx-1 h-px w-8 bg-border sm:w-12">
                <div
                  ref={(el) => {
                    lineRefs.current[index] = el;
                  }}
                  className="h-full w-full bg-edge"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
