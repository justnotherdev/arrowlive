'use client';

import { useState, useEffect } from 'react';
import { BracketsWidget } from './BracketsWidget';
import { useSelectedTournament } from './SelectedTournamentContext';
import type { BracketResults } from '@/core/types';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

function BracketsSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-[var(--border)] shrink-0">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-6 w-28 rounded-lg" />
      </div>

      <div className="flex flex-col p-3 py-5 gap-3">
        {/* Two archer cards + VS */}
        <div className="grid grid-cols-[1fr_48px_1fr] gap-3">
          <div className="flex items-center gap-2 p-2 rounded-xl border border-[var(--border)] bg-[var(--bg-hover)]">
            <div className="flex-1 min-w-0 flex flex-col gap-1.5">
              <div className="skeleton h-3.5 w-3/4 rounded" />
              <div className="skeleton h-2.5 w-1/2 rounded" />
            </div>
            <div className="skeleton h-8 w-8 rounded" />
          </div>
          <div className="flex items-center justify-center">
            <div className="skeleton h-3 w-6 rounded" />
          </div>
          <div className="flex items-center gap-2 p-2 rounded-xl border border-[var(--border)] bg-[var(--bg-hover)]">
            <div className="skeleton h-8 w-8 rounded" />
            <div className="flex-1 min-w-0 flex flex-col gap-1.5 items-end">
              <div className="skeleton h-3.5 w-3/4 rounded" />
              <div className="skeleton h-2.5 w-1/2 rounded" />
            </div>
          </div>
        </div>

        {/* Set-by-set */}
        <div className="flex flex-col gap-2 mt-1">
          <div className="skeleton h-2.5 w-14 rounded" />
          <div className="flex gap-2 justify-center">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1 min-w-[54px]">
                <div className="skeleton h-2 w-5 rounded" />
                <div className="skeleton h-10 w-full rounded-md" />
                <div className="skeleton h-10 w-full rounded-md" />
              </div>
            ))}
            <div className="flex flex-col items-center gap-1 min-w-[54px]">
              <div className="skeleton h-2 w-6 rounded" />
              <div className="skeleton h-10 w-full rounded-md" />
              <div className="skeleton h-10 w-full rounded-md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BracketsWidgetLoader() {
  const { selectedId, selectedCode, allEvents, eventsLoaded } = useSelectedTournament();
  const [data, setData] = useState<BracketResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const bracketEvents = allEvents.filter(e => e.availableResults.includes('bracket'));
  const hasBrackets = bracketEvents.length > 0;
  const activeCode = bracketEvents.some(e => e.code === selectedCode)
    ? selectedCode
    : (bracketEvents[0]?.code ?? '');

  useEffect(() => {
    if (!selectedId || !activeCode) return;

    let cancelled = false;

    async function loadBrackets() {
      setLoading(true);
      setData(null);
      setError('');

      try {
        const res = await fetch(`${API}/api/v1/tournaments/${selectedId}/events/${activeCode}/brackets`);
        const d = await res.json();
        if (d.error) throw new Error(d.error.message);
        if (!cancelled) setData(d);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Unable to load brackets');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadBrackets();
    return () => { cancelled = true; };
  }, [selectedId, activeCode]);

  if (!selectedId) return (
    <div className="flex items-center justify-center h-full text-[12px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  if (!eventsLoaded || loading) return <BracketsSkeleton />;

  if (!hasBrackets) return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-8 py-[60px]">
      {/* Bracket icon — two-round bracket shape */}
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="opacity-20" aria-hidden="true">
        <rect x="2" y="8" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="2" className="text-[var(--text-secondary)]" />
        <rect x="2" y="24" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="2" className="text-[var(--text-secondary)]" />
        <rect x="2" y="32" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="2" className="text-[var(--text-secondary)]" />
        <rect x="18" y="16" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="2" className="text-[var(--text-secondary)]" />
        <rect x="18" y="28" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="2" className="text-[var(--text-secondary)]" />
        <rect x="34" y="20" width="12" height="8" rx="3" stroke="currentColor" strokeWidth="2" className="text-[var(--text-secondary)]" />
        <path d="M14 12 H16 Q17 12 17 13 V20" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-secondary)]" strokeLinecap="round" />
        <path d="M14 28 H16 Q17 28 17 27 V24" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-secondary)]" strokeLinecap="round" />
        <path d="M14 36 H16 Q17 36 17 35 V32" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-secondary)]" strokeLinecap="round" />
        <path d="M30 20 H32 Q33 20 33 21 V24" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-secondary)]" strokeLinecap="round" />
        <path d="M30 32 H32 Q33 32 33 31 V28" stroke="currentColor" strokeWidth="1.5" className="text-[var(--text-secondary)]" strokeLinecap="round" />
      </svg>
      <div className="flex flex-col gap-1.5">
        <p className="text-[14px] font-semibold text-[var(--text-secondary)]">Brackets not available yet</p>
        <p className="text-[12px] text-[var(--text-muted)] leading-relaxed max-w-[200px]">Published once qualification ends and seeding is confirmed</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center h-full text-[12px] text-[var(--accent-red)]">{error}</div>
  );

  if (!data) return <BracketsSkeleton />;

  return <BracketsWidget data={data} />;
}
