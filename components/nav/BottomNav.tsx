'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { MOBILE_MORE_NAV, MOBILE_NAV } from './navItems';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/Modal';

/** Mobile-only bottom tab bar with a "more" sheet for secondary nav (§25). */
export function BottomNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        {MOBILE_NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium',
                active ? 'text-accent' : 'text-ink-muted',
              )}
            >
              <span className="text-base leading-none">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
        <button
          onClick={() => setMoreOpen(true)}
          className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium text-ink-muted"
        >
          <span className="text-base leading-none">⋯</span>
          More
        </button>
      </nav>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="More" variant="sheet">
        <div className="grid grid-cols-3 gap-3">
          {MOBILE_MORE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreOpen(false)}
              className="flex flex-col items-center gap-1.5 rounded-lg border border-border bg-surface-raised px-2 py-3 text-[11px] text-ink"
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </Modal>
    </>
  );
}
