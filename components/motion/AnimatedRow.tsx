'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Staggered entrance for a single `<tr>` — split out from StaggerList
 * because table rows can't be wrapped in a plain `<div>` without breaking
 * table semantics/a11y. `index` drives the stagger offset.
 */
export function AnimatedRow({
  index,
  className,
  children,
}: {
  index: number;
  className?: string;
  children: ReactNode;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) return <tr className={className}>{children}</tr>;

  return (
    <motion.tr
      className={className}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 12) * 0.035 }}
    >
      {children}
    </motion.tr>
  );
}
