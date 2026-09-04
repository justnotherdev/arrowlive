'use client';

import { ChevronRight } from 'lucide-react';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import { useQualification } from '../domain/use-qualification';
import { AthleteDetail } from './components/AthleteDetail';

function rankColor(rank: number) {
  if (rank === 1) return 'text-[var(--accent-gold)]';
  if (rank <= 3) return 'text-[var(--accent-navy)]';
  return 'text-[var(--text-muted)]';
}

function splitName(name: string): [string, string] {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length <= 1) return [name, ''];
  const surnames = parts.filter(p => p === p.toUpperCase() && /[A-Z]/.test(p));
  const firstnames = parts.filter(p => p !== p.toUpperCase() || !/[A-Z]/.test(p));
  if (surnames.length > 0) return [firstnames.join(' '), surnames.join(' ')];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}

function toTitle(s: string): string {
  return s.replace(/\S+/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

export function MobileQualification() {
  const { selectedId, selectedCode, setSelectedCode, allEvents } = useSelectedTournament();
  const {
    results,
    liveStatus,
    arrowData,
    loading,
    error,
    detailAthlete,
    selectedDiscipline,
    openDetail,
    closeDetail,
  } = useQualification();

  const qualEvents = allEvents.filter(e => e.availableResults.includes('qualification'));

  // Detail view — full-height replacement
  if (detailAthlete) {
    const nameParts = detailAthlete.name.toLowerCase().split(' ').filter(Boolean);
    const result = results.find(r =>
      nameParts.every(p => r.athlete.displayName.toLowerCase().includes(p)),
    );
    return (
      <AthleteDetail
        athlete={detailAthlete}
        result={result}
        discipline={selectedDiscipline}
        onBack={closeDetail}
      />
    );
  }

  if (!selectedId) return (
    <div className="flex items-center justify-center py-16 text-[13px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">

      {/* Event tabs */}
      {qualEvents.length > 1 && (
        <>
          <div className="flex items-center gap-3 px-4 pt-4 pb-2 shrink-0">
            <div className="flex-1 h-px bg-[var(--border)]" />
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest shrink-0">Category</span>
            <div className="flex-1 h-px bg-[var(--border)]" />
          </div>
          <div className="overflow-x-auto px-4 pb-3 shrink-0 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
            <div className="flex gap-2 w-max">
              {qualEvents.map(e => (
                <button
                  key={e.code}
                  onClick={() => setSelectedCode(e.code)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                    selectedCode === e.code
                      ? 'bg-[var(--accent-navy)] border-[var(--accent-navy)] text-white'
                      : 'bg-[var(--bg-hover)] border-[var(--border)] text-[var(--text-secondary)]'
                  }`}
                >
                  {e.code}
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Live status banner */}
      {!loading && liveStatus && !liveStatus.finished && liveStatus.arrowsShot > 0 && (
        <div className="mx-4 mt-2 mb-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)]">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
          <span className="text-[11px] font-bold text-red-500 uppercase tracking-wider">Live</span>
          <span className="text-[11px] text-[var(--text-muted)]">
            {liveStatus.arrowsShot} / {liveStatus.maxArrows} arrows
          </span>
          <span className="ml-auto text-[10px] text-[var(--text-muted)]">
            {Math.round((liveStatus.arrowsShot / liveStatus.maxArrows) * 100)}%
          </span>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="flex flex-col">
          <div className="flex items-center gap-3 px-4 pt-4 pb-2">
            <div className="flex-1 h-px bg-[var(--border)]" />
            <div className="skeleton h-2.5 w-16 rounded" />
            <div className="flex-1 h-px bg-[var(--border)]" />
          </div>
          <div className="px-4 pb-3">
            <div className="flex gap-2 w-max">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-7 w-12 rounded-lg" />)}
            </div>
          </div>
          <div className="px-4 flex flex-col gap-0.5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 py-3 border-b border-[var(--border-subtle)]">
                <div className="skeleton h-4 w-6 rounded shrink-0" />
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="skeleton h-3.5 rounded" style={{ width: `${50 + (i * 13) % 35}%` }} />
                  <div className="skeleton h-2.5 w-28 rounded" />
                </div>
                <div className="skeleton h-5 w-10 rounded" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="px-4 py-8 text-center">
          <p className="text-[13px] text-[var(--text-secondary)]">Results unavailable</p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">{error}</p>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && results.length === 0 && (
        <div className="px-4 py-8 text-center">
          <p className="text-[13px] text-[var(--text-muted)]">
            {liveStatus && !liveStatus.finished ? 'Competition not started yet' : 'No results yet'}
          </p>
        </div>
      )}

      {/* Leaderboard */}
      {!loading && results.length > 0 && (
        <div className="flex flex-col px-4">
          {results.map((r, i) => {
            const [firstname, surname] = splitName(r.athlete.displayName);
            const clubLabel = r.club.name ?? r.club.code ?? '';
            const tens = r.scores.tens != null ? `${r.scores.tens}×10` : null;
            const xs = r.scores.xs != null ? `${r.scores.xs}×X` : null;
            const meta = [clubLabel, [tens, xs].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
            const hasDetail = arrowData != null;
            const isLive = liveStatus && !liveStatus.finished;
            const arrowProgress = isLive && r.arrowsShot < liveStatus.maxArrows
              ? `${r.arrowsShot}/${liveStatus.maxArrows}`
              : null;

            return (
              <button
                key={i}
                onClick={() => hasDetail && openDetail(r.athlete.displayName)}
                disabled={!hasDetail}
                className={`w-full text-left flex items-center gap-3 py-3 border-b border-[var(--border-subtle)] transition-colors relative ${
                  hasDetail ? 'cursor-pointer active:bg-[var(--bg-hover)]' : 'cursor-default'
                }`}
              >
                <span className={`text-[13px] font-black tabular-nums w-6 text-right shrink-0 ${rankColor(r.rank)}`}>
                  {r.rank}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] leading-snug truncate">
                    <span className="font-bold text-[var(--text-primary)] uppercase tracking-tight">{surname}</span>
                    {firstname ? <span className="font-normal text-[var(--text-secondary)] normal-case tracking-normal ml-1">{toTitle(firstname)}</span> : null}
                  </p>
                  {meta && <p className="text-[10.5px] text-[var(--text-muted)] mt-0.5 truncate">{meta}</p>}
                </div>
                <div className="flex flex-col items-end shrink-0">
                  <span className="text-[18px] font-black tabular-nums text-[var(--text-primary)] leading-none">
                    {r.scores.total}
                  </span>
                  {arrowProgress && (
                    <span className="text-[9px] text-[var(--text-muted)] tabular-nums leading-none mt-0.5">
                      {arrowProgress}
                    </span>
                  )}
                </div>
                {hasDetail && <ChevronRight size={14} className="text-[var(--text-muted)] shrink-0 -mr-1" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
