'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Trophy, Radio, GitBranch, BarChart2,
  Users, Shield, Star, Settings, RefreshCw,
} from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { label: 'Tournaments', icon: Trophy, href: '/tournaments' },
  { label: 'Live Results', icon: Radio, href: '/live', dot: true },
  { label: 'Brackets', icon: GitBranch, href: '/brackets' },
  { label: 'Rankings', icon: BarChart2, href: '/rankings' },
  { label: 'Athletes', icon: Users, href: '/athletes' },
  { label: 'Clubs', icon: Shield, href: '/clubs' },
  { label: 'Favorites', icon: Star, href: '/favorites' },
  { label: 'Settings', icon: Settings, href: '/settings' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col w-[210px] shrink-0 h-full bg-[var(--bg-card)] border-r border-[var(--border)]">
      {/* Logo */}
      <div className="flex items-center px-5 h-12 shrink-0">
        <span className="text-[17px] font-black italic tracking-tight leading-none select-none">
          <span className="text-[var(--text-primary)]">Arrow</span>
          <span className="text-[var(--accent-navy)]">Live</span>
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-1 overflow-y-auto space-y-0.5">
        {navItems.map(({ label, icon: Icon, href, dot }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={[
                'flex items-center gap-2.5 px-3 py-[7px] rounded-md text-[13px] font-medium transition-all duration-100 relative cursor-pointer',
                active
                  ? 'bg-[var(--accent-navy)] text-white'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-white opacity-60" />
              )}
              <Icon size={15} strokeWidth={active ? 2 : 1.75} />
              <span>{label}</span>
              {dot && <span className="w-[5px] h-[5px] rounded-full ml-auto bg-[var(--accent-red)]" />}
            </Link>
          );
        })}
      </nav>

      {/* Status */}
      <div className="px-4 py-3 shrink-0 border-t border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <span className="w-[7px] h-[7px] rounded-full bg-emerald-500 shrink-0" />
          <span className="text-[11px] font-medium text-[var(--text-secondary)]">Synced from IANSEO</span>
          <RefreshCw size={10} className="text-[var(--text-muted)] ml-auto" />
        </div>
      </div>
    </aside>
  );
}
