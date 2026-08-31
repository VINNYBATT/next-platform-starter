import Link from 'next/link';
import { Logo } from '@/components/brand/Logo';

/** Mobile/tablet top bar — the sidebar carries the logo on desktop instead. */
export function TopBar() {
  return (
    <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 md:hidden">
      <Link href="/">
        <Logo />
      </Link>
      <Link
        href="/profile"
        className="rounded-full border border-border px-3 py-1 text-xs font-medium text-ink-muted"
      >
        Profile
      </Link>
    </header>
  );
}
