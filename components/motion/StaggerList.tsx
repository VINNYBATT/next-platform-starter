'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Staggered entrance for a list/grid of cards (dashboard opportunity lists,
 * the Casino Scanner table body, Strategy Lab cards). Server components
 * fetch the data; this thin client wrapper only owns the entrance timing —
 * the data itself stays server-rendered.
 */
export function StaggerList({
  children,
  className,
  staggerDelay = 0.04,
}: {
  children: ReactNode[];
  className?: string;
  staggerDelay?: number;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: staggerDelay } } }}
    >
      {children.map((child, index) => (
        <motion.div
          key={index}
          variants={{
            hidden: { opacity: 0, y: 8 },
            visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } },
          }}
        >
          {child}
        </motion.div>
      ))}
    </motion.div>
  );
}
