'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

/**
 * Shared overlay primitive. `variant="modal"` centers on all breakpoints;
 * `variant="sheet"` docks to the bottom on mobile and behaves like a modal
 * on desktop — this is the "Drawer / Bottom Sheet" component from the
 * design system, intentionally unified since the interaction pattern is
 * identical, only the placement differs (§26).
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
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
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
      </div>
    </div>
  );
}
