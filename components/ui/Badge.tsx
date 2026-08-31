import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'edge' | 'caution' | 'danger' | 'neutral' | 'accent';

const TONE_CLASSES: Record<Tone, string> = {
  edge: 'bg-edge/15 text-edge border-edge/30',
  caution: 'bg-caution/15 text-caution border-caution/30',
  danger: 'bg-danger/15 text-danger border-danger/30',
  neutral: 'bg-neutral-signal/15 text-neutral-signal border-neutral-signal/30',
  accent: 'bg-accent/15 text-accent border-accent/30',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    />
  );
}
