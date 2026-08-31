export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function formatPercent(value: number, fractionDigits = 2): string {
  return `${(value * 100).toFixed(fractionDigits)}%`;
}

export function formatRelativeSeconds(seconds: number): string {
  if (seconds < 60) return `Updated ${Math.max(0, Math.floor(seconds))} seconds ago`;
  if (seconds < 3600) return `Updated ${Math.floor(seconds / 60)} minutes ago`;
  return `Updated ${Math.floor(seconds / 3600)} hours ago`;
}

export function generateId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${prefix}_${random}`;
}
