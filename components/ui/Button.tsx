'use client';

import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

// Motion redefines a handful of DOM event handlers (onDrag, onAnimationStart,
// etc.) for its own gesture/animation system — omit those from the native
// button props so the two don't collide on type.
type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'onAnimationEnd' | 'onAnimationIteration'
>;

export interface ButtonProps extends NativeButtonProps {
  variant?: Variant;
  size?: Size;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-strong',
  secondary: 'bg-surface-raised text-ink border border-border hover:border-ink-faint',
  ghost: 'bg-transparent text-ink hover:bg-surface-raised',
  danger: 'bg-danger text-white hover:opacity-90',
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: 'text-xs px-3 py-1.5 rounded-md',
  md: 'text-sm px-4 py-2.5 rounded-lg',
  lg: 'text-base px-5 py-3 rounded-lg',
};

// Motion supplies the primary UI motion system: a quick tap-scale gives
// every button real touch feedback on mobile, skipped under
// prefers-reduced-motion rather than just shortened.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'primary', size = 'md', ...props },
  ref,
) {
  const reducedMotion = usePrefersReducedMotion();

  return (
    <motion.button
      ref={ref}
      whileTap={reducedMotion || props.disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.1 }}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-colors',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
});
