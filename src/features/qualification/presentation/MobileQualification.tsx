'use client';

import { useRef, useState, useCallback, useEffect, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import { useQualification } from '../domain/use-qualification';
import { AthleteDetail } from './components/AthleteDetail';

const PULL_THRESHOLD = 72;
const MAX_PULL = 80;

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

function rankDisplay(rank: number): { medal: string | null; color: string } {
  if (rank <= 3) return { medal: MEDALS[rank], color: 'text-[var(--text-muted)]' };
  return { medal: null, color: 'text-[var(--text-muted)]' };
}

function splitName(name: string): [string, string] {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length <= 1) return ['', name];
  const surnames = parts.filter(p => p === p.toUpperCase() && /[A-Z]/.test(p));
  const firstnames = parts.filter(p => p !== p.toUpperCase() || !/[A-Z]/.test(p));
  if (surnames.length > 0) return [firstnames.join(' '), surnames.join(' ')];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}

function toTitle(s: string): string {
  return s.replace(/\S+/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}


export function MobileQualification({ selectorRow }: { selectorRow?: ReactNode }) {
  const { selectedId, selectedCode, allEvents, competitionType } = useSelectedTournament();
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
    refresh,
  } = useQualification();

  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const pulling = useRef(false);
  const refreshStartedAt = useRef(0);
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    pulling.current = false;
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (dy <= 0 || el.scrollTop > 0) { pulling.current = false; return; }
    pulling.current = true;
    const dampened = Math.min(dy * 0.45, MAX_PULL);
    setPullY(dampened);
  }, []);

  const onTouchEnd = useCallback(() => {
    if (pulling.current && pullY >= PULL_THRESHOLD && !refreshing) {
      refreshStartedAt.current = Date.now();
      setRefreshing(true);
      refresh();
    }
    pulling.current = false;
    setPullY(0);
  }, [pullY, refreshing, refresh]);

  useEffect(() => {
    if (refreshing && !loading) {
      const elapsed = Date.now() - refreshStartedAt.current;
      const remaining = Math.max(0, 2000 - elapsed);
      const t = setTimeout(() => setRefreshing(false), remaining);
      return () => clearTimeout(t);
    }
  }, [loading, refreshing]);

  const isTeamMode = competitionType !== 'individual';

  // Detail view — individual only
  if (detailAthlete) {
    const nameParts = detailAthlete.name.toLowerCase().split(' ').filter(Boolean);
    const result = results.find(r =>
      nameParts.every(p => r.athlete.displayName.toLowerCase().includes(p)),
    );
    const rank = result?.rank ?? null;
    return (
      <AthleteDetail
        athlete={detailAthlete}
        result={result}
        discipline={selectedDiscipline}
        rank={rank}
        onBack={closeDetail}
      />
    );
  }

  if (!selectedId) return (
    <div className="flex items-center justify-center py-16 text-[13px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  const progress = Math.min(pullY / PULL_THRESHOLD, 1);
  const isLive = liveStatus && !liveStatus.finished && liveStatus.arrowsShot > 0;
  const isCompleted = liveStatus?.finished;
  const isNotStarted = liveStatus && !liveStatus.finished && liveStatus.arrowsShot === 0;

  return (
    <div
      className="flex-1 min-h-0 flex flex-col relative overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Pull indicator */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-center pointer-events-none z-10"
        style={{ height: 40, transform: `translateY(${pullY - 40}px)`, transition: pullY === 0 ? 'transform 0.2s ease' : 'none' }}
      >
        <svg
          className={`w-5 h-5 text-[var(--text-muted)] ${refreshing ? 'animate-spin' : ''}`}
          style={{ opacity: refreshing ? 1 : progress, transform: refreshing ? undefined : `rotate(${progress * 360}deg)`, transition: refreshing ? undefined : 'opacity 0.1s' }}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
        </svg>
      </div>

      {/* Scrollable content */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto flex flex-col overscroll-none"
      >
      <div style={{ transform: `translateY(${pullY}px)`, transition: pullY === 0 ? 'transform 0.2s ease' : 'none' }}>
        {selectorRow}

      {/* Status banner */}
      {!loading && liveStatus && (
        <div className="mx-4 mt-0 mb-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)]">
          {isLive && (
            <>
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
            </>
          )}
          {isNotStarted && (
            <>
              <span className="h-2 w-2 rounded-full bg-[var(--text-muted)] shrink-0" />
              <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Not started</span>
            </>
          )}
          {isCompleted && (
            <>
              <span className="h-2 w-2 rounded-full bg-emerald-600 shrink-0" />
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Completed</span>
              <span className="ml-auto text-[10px] text-[var(--text-muted)]">{results.length} {isTeamMode ? 'teams' : 'archers'}</span>
            </>
          )}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="flex flex-col px-4 mt-2">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-3 border-b border-[var(--border-subtle)]">
              <div className="skeleton h-4 w-5 rounded shrink-0" />
              <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                <div className="skeleton h-3.5 rounded" style={{ width: `${45 + (i * 17) % 40}%` }} />
                <div className="skeleton h-2.5 w-32 rounded" />
              </div>
              <div className="skeleton h-6 w-9 rounded shrink-0" />
            </div>
          ))}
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
            const clubLabel = r.club.name ?? r.club.code ?? '';
            const hasDetail = !isTeamMode && arrowData != null;
            const isLiveEntry = liveStatus && !liveStatus.finished;
            const arrowProgress = isLiveEntry && r.arrowsShot < liveStatus.maxArrows
              ? `${r.arrowsShot}/${liveStatus.maxArrows}`
              : null;

            if (isTeamMode) {
              const rawName = r.athlete.displayName;
              // Strip redundant "CODE - " prefix (e.g. "RM - INTERCLUBS 3" → "INTERCLUBS 3")
              // Only strip when CODE matches the bare event code (T-prefix stripped)
              const bareCode = selectedCode.replace(/^T/i, '');
              const prefixRe = new RegExp(`^${bareCode}\\s*-\\s*`, 'i');
              const teamName = prefixRe.test(rawName) ? rawName.replace(prefixRe, '') : rawName;
              const members: string[] = r.members && r.members.length > 0
                ? r.members.map(m => {
                    const parts = m.trim().split(' ').filter(Boolean);
                    const upper = parts.filter(p => p === p.toUpperCase() && /[A-Z]/.test(p));
                    const given = parts.filter(p => p !== p.toUpperCase() || !/[A-Z]/.test(p));
                    const surname = upper.length > 0 ? toTitle(upper.join(' ')) : parts[0];
                    const initial = given.length > 0 ? ` ${given[0].charAt(0).toUpperCase()}.` : '';
                    return `${surname}${initial}`;
                  })
                : (clubLabel !== teamName ? [clubLabel] : []);
              const hasMembers = members.length > 0;
              return (
                <div
                  key={i}
                  className="flex items-center gap-3 py-3 border-b border-[var(--border-subtle)]"
                >
                  <span className="text-[13px] font-black tabular-nums w-6 text-right shrink-0 text-[var(--text-muted)]">
                    {MEDALS[r.rank] ?? r.rank}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-[var(--text-primary)] uppercase tracking-tight leading-snug truncate">
                      {teamName}
                    </p>
                    {hasMembers && (
                      <div className="mt-0.5 flex flex-col gap-0">
                        {members.map((m, mi) => (
                          <p key={mi} className="text-[10.5px] text-[var(--text-muted)] leading-snug">{m}</p>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-[18px] font-black tabular-nums text-[var(--text-primary)] leading-none">
                      {r.scores.total}
                    </span>
                    {arrowProgress && (
                      <span className="text-[9px] text-[var(--text-muted)] tabular-nums leading-none mt-0.5">{arrowProgress}</span>
                    )}
                  </div>
                </div>
              );
            }

            const tens = r.scores.tens != null ? `${r.scores.tens}×10` : null;
            const xs = r.scores.xs != null ? `${r.scores.xs}×X` : null;
            const [firstname, surname] = splitName(r.athlete.displayName);
            const meta = [clubLabel, [tens, xs].filter(Boolean).join(' ')].filter(Boolean).join(' · ');

            return (
              <button
                key={i}
                onClick={() => hasDetail && openDetail(r.athlete.displayName)}
                disabled={!hasDetail}
                className={`w-full text-left flex items-center gap-3 py-3 border-b border-[var(--border-subtle)] transition-colors relative ${
                  hasDetail ? 'cursor-pointer active:bg-[var(--bg-hover)]' : 'cursor-default'
                }`}
              >
                <span className="text-[13px] font-black tabular-nums w-6 text-right shrink-0 text-[var(--text-muted)]">
                  {MEDALS[r.rank] ?? r.rank}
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
      </div>{/* end transform wrapper */}
      </div>{/* end scroll container */}
    </div>
  );
}
