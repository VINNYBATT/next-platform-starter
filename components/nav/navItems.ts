export interface NavItem {
  href: string;
  label: string;
  icon: string; // simple glyph, keeps the nav dependency-free
}

// Full desktop sidebar (§25).
export const PRIMARY_NAV: NavItem[] = [
  { href: '/', label: 'Home', icon: '◆' },
  { href: '/planner', label: 'Play Planner', icon: '⌘' },
  { href: '/casino', label: 'Casino', icon: '▤' },
  { href: '/live', label: 'Live', icon: '●' },
  { href: '/strategy-lab', label: 'Strategy Lab', icon: '⚗' },
  { href: '/simulator', label: 'Simulator', icon: '∿' },
  { href: '/history', label: 'History', icon: '↺' },
  { href: '/risk-guard', label: 'Risk Guard', icon: '⛨' },
  { href: '/learn', label: 'Learn', icon: '☰' },
  { href: '/profile', label: 'Profile', icon: '☺' },
];

// Deliberately curated, not a truncation of the desktop list (§25).
export const MOBILE_NAV: NavItem[] = [
  { href: '/', label: 'Home', icon: '◆' },
  { href: '/casino', label: 'Casino', icon: '▤' },
  { href: '/planner', label: 'Planner', icon: '⌘' },
  { href: '/live', label: 'Live', icon: '●' },
  { href: '/profile', label: 'Profile', icon: '☺' },
];

export const MOBILE_MORE_NAV: NavItem[] = PRIMARY_NAV.filter(
  (item) => !MOBILE_NAV.some((m) => m.href === item.href),
);
