import { cn } from '@/lib/utils';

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
      <div className={cn('h-full rounded-full transition-all', toneClass)} style={{ width: `${clamped}%` }} />
    </div>
  );
}
