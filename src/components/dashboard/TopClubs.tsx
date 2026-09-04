'use client';

import { useState, useEffect } from 'react';
import { useSelectedTournament } from './SelectedTournamentContext';

interface ClubEntry {
  name: string;
  gold: number;
  silver: number;
  bronze: number;
}

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export function TopClubs() {
  const { selectedId, allEvents, eventsLoaded } = useSelectedTournament();
  const [clubs, setClubs] = useState<ClubEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const qualEvents = allEvents.filter(e => !e.isTeam && e.availableResults.includes('qualification'));

  useEffect(() => {
    if (!selectedId || !eventsLoaded) return;

    let cancelled = false;

    async function loadClubs() {
      if (qualEvents.length === 0) {
        setClubs([]);
        return;
      }

      setLoading(true);
      const responses = await Promise.all(
        qualEvents.map(e =>
          fetch(`${API}/api/v1/tournaments/${selectedId}/events/${e.code}/qualification`)
            .then(r => r.json())
            .then(res => res?.results ?? [])
            .catch(() => [])
        )
      );
      if (cancelled) return;

      const map = new Map<string, ClubEntry>();
      for (const results of responses) {
        for (const r of results) {
          if (r.rank > 3) continue;
          const key = r.club?.name ?? r.club?.code ?? 'Unknown';
          if (!map.has(key)) map.set(key, { name: key, gold: 0, silver: 0, bronze: 0 });
          const c = map.get(key)!;
          if (r.rank === 1) c.gold++;
          else if (r.rank === 2) c.silver++;
          else if (r.rank === 3) c.bronze++;
        }
      }
      const sorted = [...map.values()].sort((a, b) =>
        (b.gold * 3 + b.silver * 2 + b.bronze) - (a.gold * 3 + a.silver * 2 + a.bronze)
      );
      setClubs(sorted);
      setLoading(false);
    }

    void loadClubs();
    return () => { cancelled = true; };
  }, [selectedId, eventsLoaded]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3 pb-2 shrink-0">
        <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Medal Table</span>
      </div>

      <div className="flex-1 overflow-y-auto pb-3">
        {loading || !eventsLoaded ? (
          <div className="flex flex-col gap-2 px-4 pt-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="skeleton h-2.5 rounded flex-1" style={{ width: `${50 + (i * 13) % 35}%` }} />
                <div className="skeleton h-2.5 w-16 rounded" />
              </div>
            ))}
          </div>
        ) : clubs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[11px] text-[var(--text-muted)]">No data</div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center gap-2 px-4 pb-1">
              <span className="flex-1" />
              <span className="text-[10px] text-[var(--text-muted)] w-5 text-center">🥇</span>
              <span className="text-[10px] text-[var(--text-muted)] w-5 text-center">🥈</span>
              <span className="text-[10px] text-[var(--text-muted)] w-5 text-center">🥉</span>
            </div>
            <div className="flex flex-col">
              {clubs.map((c, i) => (
                <div key={c.name} className={`flex items-center gap-2 px-4 py-1.5 ${i % 2 === 0 ? '' : 'bg-[var(--bg-hover)]/40'}`}>
                  <span className="text-[10px] text-[var(--text-muted)] w-3 shrink-0">{i + 1}</span>
                  <span className="flex-1 min-w-0 text-[11px] text-[var(--text-primary)] truncate">{c.name}</span>
                  <span className="text-[12px] font-bold tabular-nums w-5 text-center text-[var(--accent-gold)]">{c.gold || '—'}</span>
                  <span className="text-[12px] font-bold tabular-nums w-5 text-center text-[var(--text-secondary)]">{c.silver || '—'}</span>
                  <span className="text-[12px] font-bold tabular-nums w-5 text-center" style={{ color: '#a0724a' }}>{c.bronze || '—'}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
