'use client';

import { BarChart2, Swords } from 'lucide-react';

export type ActiveTab = 'results' | 'brackets';

const tabs: { key: ActiveTab; label: string; Icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }> }[] = [
  { key: 'results', label: 'Results', Icon: BarChart2 },
  { key: 'brackets', label: 'Brackets', Icon: Swords },
];

interface Props {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
}

export function BottomTabBar({ activeTab, setActiveTab }: Props) {
  return (
    <nav
      className="flex md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[var(--bg-card)] border-t border-[var(--border)]"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
    >
      {tabs.map(({ key, label, Icon }) => {
        const active = activeTab === key;
        return (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-medium transition-colors cursor-pointer ${
              active ? 'text-[var(--accent-navy)]' : 'text-[var(--text-muted)]'
            }`}
          >
            <Icon size={20} strokeWidth={active ? 2.2 : 1.75} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
