'use client';

import React, { useRef, useState, useCallback, useLayoutEffect, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import { useBrackets } from '../domain/use-brackets';
import { ScrollFade } from '@/components/shared/ScrollFade';
import type { BracketMatch } from '@/core/types';

function displayName(raw: string): string {
  return /^unknown$/i.test(raw.trim()) ? 'TBD' : raw;
}

function splitName(name: string): [string, string] {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length <= 1) return ['', name];
  const surnames = parts.filter(p => p === p.toUpperCase() && /[A-Z]/.test(p));
  const firstnames = parts.filter(p => p !== p.toUpperCase() || !/[A-Z]/.test(p));
  if (surnames.length > 0) return [firstnames.join(' '), surnames.join(' ')];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}

function toTitle(s: string) {
  return s.replace(/\S+/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

function MatchCard({ match, round, scoringMode }: { match: BracketMatch; round: string; scoringMode: 'sets' | 'cumulative' }) {
  const isFinal = /final/i.test(round) && !/bronze/i.test(round);
  const isBronze = /bronze/i.test(round);

  function medalIcon(side: 'A' | 'B'): React.ReactNode {
    if (!match.winner || match.winner !== side) return null;
    if (isFinal) return match.winner === side ? <span className="text-[14px] leading-none">🥇</span> : <span className="text-[14px] leading-none">🥈</span>;
    if (isBronze) return <span className="text-[14px] leading-none">🥉</span>;
    return <Image src="/trophy.png" alt="winner" width={14} height={14} className="shrink-0" />;
  }

  const winnerA = match.winner === 'A';
  const winnerB = match.winner === 'B';
  const displayScoreA = scoringMode === 'cumulative' ? match.archerA.score : match.archerA.setScore;
  const displayScoreB = scoringMode === 'cumulative' ? match.archerB.score : match.archerB.setScore;
  const [firstA, surnameA] = splitName(displayName(match.archerA.name));
  const [firstB, surnameB] = splitName(displayName(match.archerB.name));
  const avgA = match.archerA.avgMatch;
  const avgB = match.archerB.avgMatch;
  const hasAvg = avgA != null || avgB != null;
  const hasSets = match.archerA.endScores.length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col">
        {/* Archer A */}
        <div className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border ${
          match.archerA.bye
            ? 'border-dashed border-[var(--border)] bg-[var(--bg-secondary)] opacity-50'
            : `bg-[var(--bg-card)] ${winnerA ? 'border-[var(--accent-red)]/60' : 'border-[var(--border)]'}`
        }`}>
          <div className="flex-1 min-w-0">
            {match.archerA.bye ? (
              <p className="text-[13px] font-bold text-[var(--text-muted)] uppercase tracking-widest">BYE</p>
            ) : match.archerA.members?.length > 0 ? (
              <>
                <div className="flex items-center gap-1.5">
                  {medalIcon('A')}
                  <p className="text-[11px] font-semibold text-[var(--text-muted)] leading-snug truncate">{displayName(match.archerA.name)}</p>
                </div>
                <div className="mt-0.5 flex flex-col gap-0.5">
                  {match.archerA.members.map((m, i) => (
                    <p key={i} className="text-[14px] font-black text-[var(--text-primary)] leading-tight tracking-tight uppercase">{m}</p>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1 truncate">
                  {match.archerA.seed ? `Seed #${match.archerA.seed}` : null}
                </p>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {medalIcon('A')}
                  <p className="text-[11px] text-[var(--text-secondary)] leading-snug">{firstA ? toTitle(firstA) : ''}</p>
                </div>
                <p className="text-[15px] font-black text-[var(--text-primary)] leading-tight tracking-tight uppercase">
                  {surnameA || match.archerA.name}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  {[match.archerA.clubName ?? match.archerA.clubCode, match.archerA.seed ? `Seed #${match.archerA.seed}` : null].filter(Boolean).join(' · ')}
                </p>
              </>
            )}
          </div>
          {!match.archerA.bye && (
            <div className="flex flex-col items-end shrink-0">
              <span className={`text-[32px] font-black tabular-nums leading-none ${winnerA ? 'text-[var(--accent-red)]' : 'text-[var(--text-secondary)]'}`}>
                {displayScoreA ?? '-'}
              </span>
              <span className="text-[9px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mt-0.5">
                {scoringMode === 'cumulative' ? 'tot' : 'pts'}
              </span>
            </div>
          )}
        </div>

        {/* VS divider */}
        <div className="flex items-center justify-center z-10 relative" style={{ marginTop: '-13px', marginBottom: '-13px' }}>
          <div className="px-3 py-1 rounded-full bg-[var(--bg-secondary)] border border-[var(--border)]">
            <span className="text-[10px] font-black text-[var(--text-muted)] tracking-widest uppercase">vs</span>
          </div>
        </div>

        {/* Archer B */}
        <div className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border ${
          match.archerB.bye
            ? 'border-dashed border-[var(--border)] bg-[var(--bg-secondary)] opacity-50'
            : `bg-[var(--bg-card)] ${winnerB ? 'border-[var(--accent-blue)]/60' : 'border-[var(--border)]'}`
        }`}>
          <div className="flex-1 min-w-0">
            {match.archerB.bye ? (
              <p className="text-[13px] font-bold text-[var(--text-muted)] uppercase tracking-widest">BYE</p>
            ) : match.archerB.members?.length > 0 ? (
              <>
                <div className="flex items-center gap-1.5">
                  {medalIcon('B')}
                  <p className="text-[11px] font-semibold text-[var(--text-muted)] leading-snug truncate">{displayName(match.archerB.name)}</p>
                </div>
                <div className="mt-0.5 flex flex-col gap-0.5">
                  {match.archerB.members.map((m, i) => (
                    <p key={i} className="text-[14px] font-black text-[var(--text-primary)] leading-tight tracking-tight uppercase">{m}</p>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1 truncate">
                  {match.archerB.seed ? `Seed #${match.archerB.seed}` : null}
                </p>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {medalIcon('B')}
                  <p className="text-[11px] text-[var(--text-secondary)] leading-snug">{firstB ? toTitle(firstB) : ''}</p>
                </div>
                <p className="text-[15px] font-black text-[var(--text-primary)] leading-tight tracking-tight uppercase">
                  {surnameB || match.archerB.name}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  {[match.archerB.clubName ?? match.archerB.clubCode, match.archerB.seed ? `Seed #${match.archerB.seed}` : null].filter(Boolean).join(' · ')}
                </p>
              </>
            )}
          </div>
          {!match.archerB.bye && (
            <div className="flex flex-col items-end shrink-0">
              <span className={`text-[32px] font-black tabular-nums leading-none ${winnerB ? 'text-[var(--accent-blue)]' : 'text-[var(--text-secondary)]'}`}>
                {displayScoreB ?? '-'}
              </span>
              <span className="text-[9px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mt-0.5">
                {scoringMode === 'cumulative' ? 'tot' : 'pts'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Set by set / End by end */}
      {hasSets && (
        <div className="flex flex-col gap-2">
          <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest text-center">
            {scoringMode === 'cumulative' ? 'End by end' : 'Set by set'}
          </p>
          <div className="flex justify-center overflow-x-auto scrollbar-none" style={{ scrollbarWidth: 'none' }}>
            <div className="flex items-start gap-2 shrink-0">
              {match.archerA.endScores.map((scoreA, i) => {
                const scoreB = match.archerB.endScores[i] ?? 0;
                const aWins = scoreA > scoreB;
                const bWins = scoreB > scoreA;
                return (
                  <div key={i} className="flex flex-col items-center gap-1 shrink-0 min-w-[44px]">
                    <span className="text-[10px] text-[var(--text-muted)] font-semibold h-5 flex items-center">
                      {scoringMode === 'cumulative' ? `E${i + 1}` : `S${i + 1}`}
                    </span>
                    <div className={`w-full flex items-center justify-center rounded-xl py-2.5 border text-[15px] font-black tabular-nums ${aWins ? 'bg-[var(--accent-red)] border-[var(--accent-red)] text-white' : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'}`}>{scoreA}</div>
                    <div className={`w-full flex items-center justify-center rounded-xl py-2.5 border text-[15px] font-black tabular-nums ${bWins ? 'bg-[var(--accent-blue)] border-[var(--accent-blue)] text-white' : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'}`}>{scoreB}</div>
                  </div>
                );
              })}
              <div className="flex flex-col items-center gap-1 shrink-0 min-w-[44px]">
                <span className="text-[10px] text-[var(--text-muted)] font-semibold h-5 flex items-center">
                  {scoringMode === 'cumulative' ? 'Tot' : 'Pts'}
                </span>
                <div className={`w-full flex items-center justify-center rounded-xl py-2.5 border text-[15px] font-black tabular-nums ${winnerA ? 'bg-[var(--accent-red)] border-[var(--accent-red)] text-white' : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'}`}>{displayScoreA ?? '-'}</div>
                <div className={`w-full flex items-center justify-center rounded-xl py-2.5 border text-[15px] font-black tabular-nums ${winnerB ? 'bg-[var(--accent-blue)] border-[var(--accent-blue)] text-white' : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'}`}>{displayScoreB ?? '-'}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Avg arrow */}
      {hasAvg && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-black tabular-nums text-[var(--accent-red)]">{avgA?.toFixed(2) ?? '—'}</span>
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest">Avg Arrow</span>
            <span className="text-[16px] font-black tabular-nums text-[var(--accent-blue)]">{avgB?.toFixed(2) ?? '—'}</span>
          </div>
          {avgA != null && avgB != null && (avgA + avgB) > 0 && (
            <div className="relative h-1.5 rounded-full overflow-hidden flex">
              <div className="h-full bg-[var(--accent-red)] rounded-l-full" style={{ width: `${(avgA / (avgA + avgB)) * 100}%` }} />
              <div className="flex-1 h-full bg-[var(--accent-blue)] rounded-r-full" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MatchCardSkeleton() {
  return (
    <div className="px-4 pb-6">
      {/* Match nav row */}
      <div className="flex items-center justify-between pb-3">
        <div className="skeleton w-7 h-7 rounded" />
        <div className="skeleton h-2.5 w-24 rounded" />
        <div className="skeleton w-7 h-7 rounded" />
      </div>
      {/* Two athlete cards with VS badge */}
      <div className="relative flex flex-col gap-2">
        <div className="skeleton h-[90px] rounded-2xl" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="skeleton w-14 h-6 rounded-full" />
        </div>
        <div className="skeleton h-[90px] rounded-2xl" />
      </div>
    </div>
  );
}

export function MobileBracketViewer({ selectorRow }: { selectorRow?: React.ReactNode }) {
  const { selectedId, allEvents, eventsLoaded, competitionType } = useSelectedTournament();
  const {
    data,
    loading,
    error,
    activeCode,
    activeRound,
    matchIdx,
    allRounds,
    namedMatches,
    setActiveCode,
    setActiveRound,
    setMatchIdx,
    refresh,
  } = useBrackets();

  const bracketEvents = allEvents.filter(e => {
    if (!e.availableResults.includes('bracket')) return false;
    if (competitionType === 'individual') return !e.isTeam;
    if (competitionType === 'mixed') return e.isTeam && e.gender === 'mixed';
    return e.isTeam && e.gender !== 'mixed';
  });
  const match = namedMatches[matchIdx] ?? namedMatches[0];
  const totalMatches = namedMatches.length;
  const scoringMode = data?.scoringMode ?? 'sets';

  // Pull-to-refresh state
  const PULL_THRESHOLD = 72;
  const MAX_PULL = 80;
  const scrollRef = useRef<HTMLDivElement>(null);
  const pullTouchStartY = useRef(0);
  const pulling = useRef(false);
  const refreshStartedAt = useRef(0);
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const onPullTouchStart = useCallback((e: React.TouchEvent) => {
    pullTouchStartY.current = e.touches[0].clientY;
    pulling.current = false;
  }, []);

  const onPullTouchMove = useCallback((e: React.TouchEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    const dy = e.touches[0].clientY - pullTouchStartY.current;
    if (dy <= 0 || el.scrollTop > 0) { pulling.current = false; return; }
    pulling.current = true;
    setPullY(Math.min(dy * 0.45, MAX_PULL));
  }, []);

  const onPullTouchEnd = useCallback(() => {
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
      const t = setTimeout(() => setRefreshing(false), Math.max(0, 2000 - (Date.now() - refreshStartedAt.current)));
      return () => clearTimeout(t);
    }
  }, [loading, refreshing]);

  const pullProgress = Math.min(pullY / PULL_THRESHOLD, 1);

  // Drag state — refs to avoid re-renders during active drag
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const adjacentRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const isDragging = useRef(false);
  const dragDir = useRef<'left' | 'right' | null>(null);
  const [adjacentIdx, setAdjacentIdx] = useState<number | null>(null);

  // After matchIdx changes (button nav), make sure adjacent is cleared
  useLayoutEffect(() => {
    setAdjacentIdx(null);
  }, [matchIdx]);

  const applyDrag = useCallback((dx: number) => {
    const track = trackRef.current;
    const adj = adjacentRef.current;
    const w = containerRef.current?.offsetWidth ?? 390;
    if (!track || !adj) return;
    track.style.transform = `translateX(${dx}px)`;
    const dir = dx < 0 ? 'left' : 'right';
    const adjOffset = dir === 'left' ? w + dx : -w + dx;
    adj.style.transform = `translateX(${adjOffset}px)`;
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    isDragging.current = true;
    dragDir.current = null;
    const track = trackRef.current;
    const adj = adjacentRef.current;
    if (track) track.style.transition = 'none';
    if (adj) adj.style.transition = 'none';
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    const dx = e.touches[0].clientX - touchStartX.current;
    if (Math.abs(dx) < 5) return;

    const goingLeft = dx < 0;
    const goingRight = dx > 0;
    const canLeft = matchIdx < totalMatches - 1;
    const canRight = matchIdx > 0;

    if (goingLeft && !canLeft) {
      // rubber-band resistance
      applyDrag(dx * 0.2);
      dragDir.current = null;
      return;
    }
    if (goingRight && !canRight) {
      applyDrag(dx * 0.2);
      dragDir.current = null;
      return;
    }

    const newDir = goingLeft ? 'left' : 'right';
    if (dragDir.current !== newDir) {
      // First time we know the direction — set adjacent card index
      dragDir.current = newDir;
      const adjIdx = newDir === 'left' ? matchIdx + 1 : matchIdx - 1;
      setAdjacentIdx(adjIdx);
    }

    applyDrag(dx);
  }, [matchIdx, totalMatches, applyDrag]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const w = containerRef.current?.offsetWidth ?? 390;
    const THRESHOLD = w * 0.35;
    const track = trackRef.current;
    const adj = adjacentRef.current;
    const transition = 'transform 0.28s cubic-bezier(0.25,0.46,0.45,0.94)';

    if (track) track.style.transition = transition;
    if (adj) adj.style.transition = transition;

    if (Math.abs(dx) >= THRESHOLD && dragDir.current) {
      // Complete — fly current card out, adjacent slides to 0
      if (track) track.style.transform = `translateX(${dx < 0 ? -w : w}px)`;
      if (adj) adj.style.transform = `translateX(0)`;
      const nextIdx = dragDir.current === 'left' ? matchIdx + 1 : matchIdx - 1;
      setTimeout(() => {
        setMatchIdx(nextIdx);
        setAdjacentIdx(null);
        if (track) { track.style.transition = 'none'; track.style.transform = 'translateX(0)'; }
        if (adj) { adj.style.transition = 'none'; adj.style.transform = ''; }
      }, 290);
    } else {
      // Snap back
      if (track) track.style.transform = 'translateX(0)';
      if (adj) {
        const w2 = containerRef.current?.offsetWidth ?? 390;
        adj.style.transform = dragDir.current === 'left' ? `translateX(${w2}px)` : `translateX(${-w2}px)`;
      }
      setTimeout(() => {
        setAdjacentIdx(null);
        if (adj) { adj.style.transition = 'none'; adj.style.transform = ''; }
      }, 290);
    }
  }, [matchIdx, setMatchIdx]);

  const navigate = useCallback((dir: 'left' | 'right') => {
    const nextIdx = dir === 'left' ? matchIdx + 1 : matchIdx - 1;
    if (nextIdx < 0 || nextIdx >= totalMatches) return;
    const w = containerRef.current?.offsetWidth ?? 390;
    const transition = 'transform 0.28s cubic-bezier(0.25,0.46,0.45,0.94)';
    const track = trackRef.current;
    const adj = adjacentRef.current;

    // Place adjacent card off-screen in the incoming direction
    setAdjacentIdx(nextIdx);
    // Defer one frame so the adjacent card is in the DOM before we animate
    requestAnimationFrame(() => {
      const adjEl = adjacentRef.current;
      if (!adjEl) return;
      adjEl.style.transition = 'none';
      adjEl.style.transform = `translateX(${dir === 'left' ? w : -w}px)`;
      // Second frame: animate both
      requestAnimationFrame(() => {
        if (track) { track.style.transition = transition; track.style.transform = `translateX(${dir === 'left' ? -w : w}px)`; }
        if (adjEl) { adjEl.style.transition = transition; adjEl.style.transform = 'translateX(0)'; }
        setTimeout(() => {
          setMatchIdx(nextIdx);
          setAdjacentIdx(null);
          if (track) { track.style.transition = 'none'; track.style.transform = 'translateX(0)'; }
          if (adjEl) { adjEl.style.transition = 'none'; adjEl.style.transform = ''; }
        }, 290);
      });
    });
  }, [matchIdx, totalMatches, setMatchIdx]);

  if (!selectedId) return (
    <div className="flex items-center justify-center py-12 text-[13px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  if (!eventsLoaded) return (
    <div className="flex flex-col pb-6">
      <div className="flex items-center gap-3 px-4 pt-4 pb-2">
        <div className="flex-1 h-px bg-[var(--border)]" />
        <div className="skeleton h-2.5 w-16 rounded" />
        <div className="flex-1 h-px bg-[var(--border)]" />
      </div>
      <div className="px-4 pb-3">
        <div className="flex gap-1.5 w-max">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-7 w-12 rounded-lg" />)}
        </div>
      </div>
      <div className="flex items-center gap-3 px-4 pt-2 pb-2">
        <div className="flex-1 h-px bg-[var(--border)]" />
        <div className="skeleton h-2.5 w-12 rounded" />
        <div className="flex-1 h-px bg-[var(--border)]" />
      </div>
      <div className="px-4 pb-3">
        <div className="flex gap-2 w-max">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-8 w-14 rounded-full" />)}
        </div>
      </div>
      <MatchCardSkeleton />
    </div>
  );

  if (!bracketEvents.length) return (
    <div className="px-4 py-10 text-center">
      <p className="text-[13px] font-medium text-[var(--text-secondary)]">No bracket data yet</p>
      <p className="text-[11px] text-[var(--text-muted)] mt-1">Published after qualification ends</p>
    </div>
  );

  if (error) return (
    <div className="px-4 py-8 text-center text-[13px] text-[var(--accent-red)]">{error}</div>
  );

  if (!data && !loading) return null;

  return (
    <div
      className="flex-1 min-h-0 flex flex-col relative overflow-hidden"
      onTouchStart={onPullTouchStart}
      onTouchMove={onPullTouchMove}
      onTouchEnd={onPullTouchEnd}
    >
      {/* Pull indicator */}
      <div
        className="absolute top-0 left-0 right-0 flex items-center justify-center pointer-events-none z-10"
        style={{ height: 40, transform: `translateY(${pullY - 40}px)`, transition: pullY === 0 ? 'transform 0.2s ease' : 'none' }}
      >
        <svg
          className={`w-5 h-5 text-[var(--text-muted)] ${refreshing ? 'animate-spin' : ''}`}
          style={{ opacity: refreshing ? 1 : pullProgress, transform: refreshing ? undefined : `rotate(${pullProgress * 360}deg)`, transition: refreshing ? undefined : 'opacity 0.1s' }}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
        </svg>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto flex flex-col overscroll-none"
      >
        <div style={{ transform: `translateY(${pullY}px)`, transition: pullY === 0 ? 'transform 0.2s ease' : 'none' }}>
          {selectorRow}
          {/* Round tabs */}
          <div className="flex items-center gap-3 px-4 pt-2 pb-2 shrink-0">
            <div className="flex-1 h-px bg-[var(--border)]" />
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest shrink-0">Round</span>
            <div className="flex-1 h-px bg-[var(--border)]" />
          </div>
          <ScrollFade className="px-4 pb-3 shrink-0">
            <div className="flex gap-2 w-max">
              {loading && !allRounds.length
                ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-8 w-14 rounded-full" />)
                : allRounds.map(round => (
                    <button
                      key={round}
                      onClick={() => { setActiveRound(round); setMatchIdx(0); }}
                      className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${activeRound === round ? 'bg-[var(--accent-navy)] text-white' : 'bg-[var(--bg-hover)] text-[var(--text-secondary)] border border-[var(--border)]'}`}
                    >
                      {round}
                    </button>
                  ))
              }
            </div>
          </ScrollFade>

          {/* Match nav + card */}
          {loading ? (
            <MatchCardSkeleton />
          ) : match ? (
            <>
              <div className="flex items-center justify-between px-4 pb-3 shrink-0">
                <button
                  onClick={() => navigate('right')}
                  disabled={matchIdx === 0 || totalMatches <= 1}
                  className="w-7 h-7 flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-25 cursor-pointer disabled:cursor-default transition-opacity"
                >
                  <ChevronLeft size={18} strokeWidth={2.5} />
                </button>
                <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">
                  Match {matchIdx + 1}{totalMatches > 1 ? ` / ${totalMatches}` : ''}
                </span>
                <button
                  onClick={() => navigate('left')}
                  disabled={matchIdx >= totalMatches - 1 || totalMatches <= 1}
                  className="w-7 h-7 flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-25 cursor-pointer disabled:cursor-default transition-opacity"
                >
                  <ChevronRight size={18} strokeWidth={2.5} />
                </button>
              </div>
              <div
                ref={containerRef}
                className="relative overflow-hidden"
                style={{ touchAction: 'pan-y' }}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
              >
                {/* Current card */}
                <div ref={trackRef} className="px-4 pb-8" style={{ willChange: 'transform' }}>
                  <MatchCard match={match} round={activeRound} scoringMode={scoringMode} />
                </div>
                {/* Adjacent card — only rendered during drag */}
                {adjacentIdx != null && namedMatches[adjacentIdx] && (
                  <div
                    ref={adjacentRef}
                    className="absolute inset-0 px-4 pb-8"
                    style={{ willChange: 'transform' }}
                  >
                    <MatchCard match={namedMatches[adjacentIdx]} round={activeRound} scoringMode={scoringMode} />
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="px-4 py-8 text-center text-[13px] text-[var(--text-muted)]">
              No matches in this round yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
