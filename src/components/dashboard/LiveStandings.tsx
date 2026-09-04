'use client';

import { useState } from 'react';
import type { QualificationResult, EventSummary } from '@/core/types';
import { ChevronDown } from 'lucide-react';

interface Props {
  initialResults: QualificationResult[];
  initialEventCode: string;
  events: EventSummary[];
  tournamentId: string;
}

export function LiveStandings({ initialResults, initialEventCode, events, tournamentId }: Props) {
  const [results, setResults] = useState(initialResults);
  const [selectedCode, setSelectedCode] = useState(initialEventCode);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const qualEvents = events.filter(e => !e.isTeam && e.availableResults.includes('qualification'));
  const selectedEvent = qualEvents.find(e => e.code === selectedCode);
  const distanceLabels = results[0]?.scores.distances.map(d => d.label) ?? [];

  async function selectEvent(code: string) {
    if (code === selectedCode) { setOpen(false); return; }
    setSelectedCode(code);
    setOpen(false);
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'}/api/v1/tournaments/${tournamentId}/events/${code}/qualification`
      );
      const data = await res.json();
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[var(--border)]">
        <span className="text-[12px] font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
          Live Qualification Standings
        </span>
        <div className="relative">
          <button
            onClick={() => setOpen(o => !o)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-[var(--bg-hover)] border border-[var(--border)] text-[var(--text-primary)] cursor-pointer hover:border-[var(--text-muted)] transition-colors"
          >
            {selectedEvent?.name ?? selectedCode}
            <ChevronDown size={12} className={`text-[var(--text-muted)] transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl shadow-2xl z-20 overflow-hidden py-1">
              {qualEvents.map(e => (
                <button
                  key={e.code}
                  onClick={() => selectEvent(e.code)}
                  className={`w-full text-left px-4 py-2 text-[12px] cursor-pointer transition-colors ${
                    e.code === selectedCode
                      ? 'text-[var(--text-primary)] bg-[var(--bg-hover)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {e.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className={`overflow-auto transition-opacity ${loading ? 'opacity-40' : 'opacity-100'}`}>
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="text-left pl-5 pr-3 py-2 text-[11px] font-medium text-[var(--text-muted)] w-12">Rank</th>
              <th className="text-left px-3 py-2 text-[11px] font-medium text-[var(--text-muted)]">Athlete</th>
              <th className="text-left px-3 py-2 text-[11px] font-medium text-[var(--text-muted)]">Club</th>
              {distanceLabels.map(l => (
                <th key={l} className="text-right px-3 py-2 text-[11px] font-medium text-[var(--text-muted)]">{l}</th>
              ))}
              <th className="text-right px-3 py-2 text-[11px] font-medium text-[var(--text-muted)]">Total</th>
              <th className="text-right px-3 py-2 text-[11px] font-medium text-[var(--text-muted)]">10s</th>
              <th className="text-right px-3 py-2 text-[11px] font-medium text-[var(--text-muted)] pr-5">Xs</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => {
              const belowCut = r.qualificationStatus === 'not-qualified';
              const isTop3 = r.rank <= 3;
              return (
                <tr
                  key={i}
                  className={`border-b border-[var(--border-subtle)] transition-colors hover:bg-[var(--bg-hover)] group ${
                    belowCut ? 'opacity-50' : ''
                  }`}
                >
                  <td className="pl-5 pr-3 py-2.5">
                    <span className={`text-[13px] font-bold tabular-nums ${
                      isTop3 ? 'text-[var(--accent-navy)]' : 'text-[var(--text-muted)]'
                    }`}>
                      {r.rank}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center text-[10px] font-bold text-[var(--text-muted)] shrink-0 group-hover:border-[var(--text-muted)] transition-colors">
                        {r.athlete.displayName.charAt(0)}
                      </div>
                      <span className="text-[13px] text-[var(--text-primary)] font-medium truncate max-w-[240px]">
                        {r.athlete.displayName}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-[12px] text-[var(--text-secondary)] truncate max-w-[140px]">
                    {r.club.name ?? r.club.code ?? '—'}
                  </td>
                  {r.scores.distances.map(d => (
                    <td key={d.label} className="px-3 py-2.5 text-right text-[12px] text-[var(--text-secondary)] tabular-nums">
                      {d.score}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 text-right text-[13px] font-bold text-[var(--text-primary)] tabular-nums">
                    {r.scores.total}
                  </td>
                  <td className="px-3 py-2.5 text-right text-[12px] text-[var(--text-secondary)] tabular-nums">
                    {r.scores.tens ?? '—'}
                  </td>
                  <td className="pr-5 pl-3 py-2.5 text-right text-[12px] text-[var(--text-secondary)] tabular-nums">
                    {r.scores.xs ?? '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
