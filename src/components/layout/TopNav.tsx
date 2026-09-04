'use client';

import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { LayoutDashboard, ListOrdered, Braces, Moon, Sun } from 'lucide-react';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { label: 'Qualification', icon: ListOrdered, href: '/qualification' },
  { label: 'Brackets', icon: Braces, href: '/brackets' },
];

export function TopNav() {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('arrowlive-theme');
    if (saved === 'dark') { document.documentElement.setAttribute('data-theme', 'dark'); setDark(true); }
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('arrowlive-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('arrowlive-theme', 'light');
    }
  }

  return (
    <header className="relative flex items-center px-5 md:h-16 shrink-0 border-b border-[var(--border)] bg-[var(--bg-card)] gap-4" style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)', paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)', paddingBottom: '0.75rem', paddingLeft: 'max(1.25rem, env(safe-area-inset-left))', paddingRight: 'max(1.25rem, env(safe-area-inset-right))' }}>
      {/* Logo — centered on mobile, left-aligned on desktop */}
      <Link href="/" className="md:shrink-0 select-none absolute left-1/2 -translate-x-1/2 md:static md:left-auto md:translate-x-0">
        <span className="text-[20px] md:text-[17px] font-black italic tracking-tight leading-none">
          <span className="text-[var(--text-primary)]">Arrow</span>
          <span className="text-[var(--accent-navy)]">Live</span>
        </span>
      </Link>

      {/* Center nav */}
      <div className="flex-1 hidden md:flex items-center justify-center gap-1">
        {navItems.map(({ label, icon: Icon, href }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={[
                'flex items-center gap-2 px-4 h-12 md:h-16 text-[13px] font-medium transition-all duration-100 relative border-b-2',
                active
                  ? 'text-[var(--accent-navy)] border-[var(--accent-navy)]'
                  : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]',
              ].join(' ')}
            >
              <Icon size={15} strokeWidth={active ? 2.2 : 1.75} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-1.5">
        {/* Theme toggle — desktop only */}
        <button
          onClick={toggleTheme}
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="hidden md:flex w-8 h-8 rounded-lg items-center justify-center bg-[var(--bg-card)] border border-[var(--border)] cursor-pointer hover:bg-[var(--bg-hover)] transition-colors"
        >
          {dark
            ? <Sun size={14} className="text-[var(--text-secondary)]" />
            : <Moon size={14} className="text-[var(--text-secondary)]" />
          }
        </button>
      </div>
    </header>
  );
}
