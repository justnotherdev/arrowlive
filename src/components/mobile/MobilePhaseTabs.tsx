'use client';

import { ListOrdered, Swords } from 'lucide-react';

export type MobilePhase = 'qualification' | 'brackets';

interface Props {
  active: MobilePhase;
  onChange: (phase: MobilePhase) => void;
}

const TABS: { key: MobilePhase; label: string; icon: React.ElementType }[] = [
  { key: 'qualification', label: 'Qualification', icon: ListOrdered },
  { key: 'brackets', label: 'Brackets', icon: Swords },
];

export function MobilePhaseTabs({ active, onChange }: Props) {
  return (
    <div className="flex border-b border-[var(--border)] bg-[var(--bg-primary)] shrink-0 overflow-x-auto">
      {TABS.map(({ key, label, icon: Icon }) => (
        <button
          key={key}
          onClick={() => onChange(key)}
          className={`flex-1 flex items-center justify-center gap-1.5 px-4 py-3 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer relative ${
            active === key
              ? 'text-[var(--accent-navy)]'
              : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
          }`}
        >
          <Icon size={14} strokeWidth={active === key ? 2.2 : 1.75} />
          {label}
          {active === key && (
            <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--accent-navy)]" />
          )}
        </button>
      ))}
    </div>
  );
}
