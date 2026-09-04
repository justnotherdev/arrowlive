'use client';

import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { MobileCompactTournamentSelector } from './MobileCompactTournamentSelector';
import { MobilePhaseTabs, type MobilePhase } from './MobilePhaseTabs';
import { MobileQualification } from '@/features/qualification/presentation/MobileQualification';
import { MobileBracketViewer } from '@/features/brackets/presentation/MobileBracketViewer';

export function MobileDashboard() {
  const [phase, setPhase] = useState<MobilePhase>('qualification');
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
    <div className="flex flex-col flex-1 min-h-0 w-full">
      {/* Tournament selector + theme toggle */}
      <div className="flex items-center gap-2 px-4 pt-4 pb-0 shrink-0">
        <div className="flex-1 min-w-0">
          <MobileCompactTournamentSelector />
        </div>
        <button
          onClick={toggleTheme}
          className="w-10 h-10 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-center shrink-0 cursor-pointer active:bg-[var(--bg-hover)] transition-colors"
        >
          {dark ? <Sun size={16} className="text-[var(--text-secondary)]" /> : <Moon size={16} className="text-[var(--text-secondary)]" />}
        </button>
      </div>

      {/* Phase tabs */}
      <div className="mt-3 shrink-0">
        <MobilePhaseTabs active={phase} onChange={setPhase} />
      </div>

      {/* Content — flex-col so h-full children resolve against the flex-allocated height */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {phase === 'qualification' ? (
          <MobileQualification />
        ) : (
          <MobileBracketViewer />
        )}
      </div>
    </div>
  );
}
