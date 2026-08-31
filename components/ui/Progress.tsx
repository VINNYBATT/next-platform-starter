'use client';

import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

export function Progress({
  value,
  tone = 'accent',
  className,
}: {
  value: number; // 0..100
  tone?: 'accent' | 'edge' | 'caution' | 'danger';
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const reducedMotion = usePrefersReducedMotion();
  const toneClass = {
    accent: 'bg-accent',
    edge: 'bg-edge',
    caution: 'bg-caution',
    danger: 'bg-danger',
  }[tone];

  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-raised', className)}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className={cn('h-full rounded-full', toneClass)}
        initial={false}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: reducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
