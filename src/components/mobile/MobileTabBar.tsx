'use client';

import { LayoutDashboard, ListOrdered, Braces, Trophy } from 'lucide-react';

export type MobileTab = 'overview' | 'qualification' | 'brackets' | 'rankings';

interface Props {
  active: MobileTab;
  onChange: (tab: MobileTab) => void;
}

const TABS: { key: MobileTab; label: string; icon: React.ElementType }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'qualification', label: 'Qualification', icon: ListOrdered },
  { key: 'brackets', label: 'Brackets', icon: Braces },
  { key: 'rankings', label: 'Rankings', icon: Trophy },
];

export function MobileTabBar({ active, onChange }: Props) {
  return (
    <div
      className="flex items-stretch shrink-0 bg-[var(--bg-card)] border-t border-[var(--border)]"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
    >
      {TABS.map(({ key, label, icon: Icon }) => {
        const isActive = active === key;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`flex-1 flex flex-col items-center justify-center gap-1 py-2.5 cursor-pointer transition-colors ${
              isActive ? 'text-[var(--accent-red)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <Icon size={20} strokeWidth={isActive ? 2.2 : 1.75} />
            <span className={`text-[10px] font-semibold tracking-tight ${isActive ? '' : ''}`}>{label}</span>
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px]" />
            )}
          </button>
        );
      })}
    </div>
  );
}
