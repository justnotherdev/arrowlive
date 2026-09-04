'use client';

import { useState, useEffect } from 'react';
import { useSelectedTournament } from './SelectedTournamentContext';
import { TournamentListItem } from './TournamentListItem';

interface TournamentListEntry {
  id: string;
  name: string;
  country: string | null;
  updatedAt: string | null;
}

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export function OngoingCompetitions() {
  const [tournaments, setTournaments] = useState<TournamentListEntry[] | null>(null);
  const { selectedId } = useSelectedTournament();

  useEffect(() => {
    fetch(`${API}/api/v1/tournaments`)
      .then(r => r.json())
      .then(d => setTournaments(d.tournaments ?? []))
      .catch(() => setTournaments([]));
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 pt-4 pb-3 shrink-0">
        <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          Today&apos;s Competitions
        </span>
        {tournaments && tournaments.length > 0 && (
          <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {tournaments.length} active
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {tournaments === null ? (
          <div className="space-y-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-lg">
                <div className="skeleton w-9 h-9 rounded-lg shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="skeleton h-3 w-32 rounded mb-1.5" />
                  <div className="skeleton h-2.5 w-20 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : tournaments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <p className="text-[12px] text-[var(--text-muted)]">No competitions today</p>
          </div>
        ) : (
          <div className="space-y-0.5">
            {tournaments.map(t => (
              <TournamentListItem
                key={t.id}
                id={t.id}
                name={t.name}
                country={t.country}
                updatedAt={t.updatedAt}
                selected={selectedId === t.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
