'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** Same staggered-entrance idea as StaggerList, but semantically a <ul>/<li> list. */
export function AnimatedList({
  children,
  className,
}: {
  children: ReactNode[];
  className?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) return <ul className={className}>{children}</ul>;

  return (
    <motion.ul
      className={className}
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
    >
      {children.map((child, index) => (
        <motion.li
          key={index}
          variants={{
            hidden: { opacity: 0, x: -6 },
            visible: { opacity: 1, x: 0, transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } },
          }}
        >
          {child}
        </motion.li>
      ))}
    </motion.ul>
  );
}
