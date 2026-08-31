'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/brand/Logo';
import { PRIMARY_NAV } from './navItems';
import { cn } from '@/lib/utils';

/** Desktop/tablet-landscape sidebar. Hidden below `md`. */
export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface md:flex">
      <div className="px-5 py-6">
        <Link href="/">
          <Logo />
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 px-3">
        {PRIMARY_NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-accent/10 text-accent'
                  : 'text-ink-muted hover:bg-surface-raised hover:text-ink',
              )}
            >
              <span className="w-4 text-center text-xs opacity-70">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-5 py-4 text-[11px] leading-relaxed text-ink-faint">
        See the game from the other side.
      </div>
    </aside>
  );
}
