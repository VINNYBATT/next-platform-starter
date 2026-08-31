/**
 * Logo concept (MASTER PROMPT §28): a stylized geometric mark pushing
 * against a house-shaped form from behind/below — "the house, seen (and
 * pushed) from the other side." Built as inline SVG so it scales cleanly
 * to favicon/app-icon sizes and has a true monochrome mode.
 */
export function LogoMark({ className, monochrome = false }: { className?: string; monochrome?: boolean }) {
  const edge = monochrome ? 'currentColor' : 'var(--color-edge)';
  const ink = monochrome ? 'currentColor' : 'var(--color-ink)';
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      {/* house silhouette, off-balance / tilted — being pushed */}
      <path
        d="M24 6 L40 18 V38 H8 V18 Z"
        stroke={ink}
        strokeWidth="2.5"
        strokeLinejoin="round"
        transform="rotate(-6 24 24)"
      />
      {/* geometric wedge pushing in from the lower-left — the "other side" */}
      <path d="M2 34 L18 26 L18 34 L10 40 Z" fill={edge} />
    </svg>
  );
}

export function Logo({ className, withWordmark = true }: { className?: string; withWordmark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <LogoMark className="h-7 w-7" />
      {withWordmark && (
        <span className="text-sm font-bold tracking-tight text-ink">
          OtherSide<span className="text-edge">Bet</span>
        </span>
      )}
    </span>
  );
}
