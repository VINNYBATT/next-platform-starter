'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/**
 * Shared overlay primitive. `variant="modal"` centers on all breakpoints;
 * `variant="sheet"` docks to the bottom on mobile and behaves like a modal
 * on desktop — this is the "Drawer / Bottom Sheet" component from the
 * design system, intentionally unified since the interaction pattern is
 * identical, only the placement differs (§26).
 *
 * Motion is the primary UI motion system (per the motion tech spec): the
 * sheet slides up from the bottom on mobile, the modal scales in on
 * desktop, both GPU-friendly (transform/opacity only), both skipped under
 * prefers-reduced-motion.
 */
export function Modal({
  open,
  onClose,
  title,
  children,
  variant = 'modal',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  variant?: 'modal' | 'sheet';
}) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const panelInitial =
    variant === 'sheet' ? { y: 32, opacity: 0 } : { scale: 0.96, opacity: 0 };
  const panelAnimate = variant === 'sheet' ? { y: 0, opacity: 1 } : { scale: 1, opacity: 1 };
  const panelExit = variant === 'sheet' ? { y: 32, opacity: 0 } : { scale: 0.96, opacity: 0 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.16 }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            initial={reducedMotion ? false : panelInitial}
            animate={panelAnimate}
            exit={reducedMotion ? undefined : panelExit}
            transition={{ duration: reducedMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'w-full border border-border bg-surface p-5 shadow-xl',
              variant === 'sheet'
                ? 'rounded-t-2xl sm:max-w-md sm:rounded-2xl'
                : 'max-w-md rounded-2xl',
            )}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">{title}</h2>
              <button
                onClick={onClose}
                aria-label="Close"
                className="rounded-md p-1 text-ink-muted hover:bg-surface-raised hover:text-ink"
              >
                ✕
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
