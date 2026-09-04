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
  const [activeCode, setActiveCode] = useState('');

  const bracketEvents = allEvents.filter(e => e.availableResults.includes('bracket'));
  const hasBrackets = bracketEvents.length > 0;

  useEffect(() => {
    if (!eventsLoaded) return;
    const code = bracketEvents.some(e => e.code === selectedCode)
      ? selectedCode
      : (bracketEvents[0]?.code ?? '');
    setActiveCode(code);
  }, [eventsLoaded, selectedCode, allEvents]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedId || !activeCode) return;
    setLoading(true);
    setData(null);
    setError('');
    fetch(`${API}/api/v1/tournaments/${selectedId}/events/${activeCode}/brackets`)
      .then(r => r.json())
      .then(d => {
        if (d.error) throw new Error(d.error.message);
        setData(d);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [selectedId, activeCode]);

  if (!selectedId) return (
    <div className="flex items-center justify-center h-full text-[12px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  if (!eventsLoaded || loading) return <BracketsSkeleton />;

  if (!hasBrackets) return (
    <div className="flex flex-col items-center justify-center h-full gap-1 text-center px-6">
      <p className="text-[13px] font-medium text-[var(--text-secondary)]">No bracket data yet</p>
      <p className="text-[11px] text-[var(--text-muted)]">Brackets are published after qualification ends</p>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center h-full text-[12px] text-[var(--accent-red)]">{error}</div>
  );

  if (!data) return <BracketsSkeleton />;

  return <BracketsWidget data={data} activeCode={activeCode} />;
}
