export function ResponsibleGamblingBanner() {
  return (
    <div className="border-t border-border bg-surface px-4 py-3 text-center text-[11px] text-ink-faint">
      Betting is not investing. No strategy can guarantee profit. OtherSideBet is an analysis
      tool — you make the final decision, and you are always in control of when to stop.{' '}
      <span className="font-medium text-ink-muted">18+</span>
    </div>
  );
}

export function NoPlayCallout({ reason }: { reason: string }) {
  return (
    <div className="rounded-xl border border-neutral-signal/30 bg-neutral-signal/5 p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">NO PLAY</p>
      <p className="mt-1 text-sm text-ink">{reason}</p>
      <p className="mt-2 text-xs text-ink-faint">
        This is a valid, successful outcome of the analysis — staying out is the best move
        whenever the mathematics don&apos;t support playing.
      </p>
    </div>
  );
}
