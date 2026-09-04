'use client';

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import type { BracketResults, BracketMatch } from '@/types/api';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

// ALL_CAPS tokens = surnames
function splitName(name: string): [string, string] {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length <= 1) return [name, ''];
  const surnames = parts.filter(p => p === p.toUpperCase() && /[A-Z]/.test(p));
  const firstnames = parts.filter(p => p !== p.toUpperCase() || !/[A-Z]/.test(p));
  if (surnames.length > 0) return [firstnames.join(' '), surnames.join(' ')];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}

function toTitle(s: string) {
  return s.replace(/\S+/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}


function MatchCard({ match, round }: { match: BracketMatch; round: string }) {
  const isFinal = /final/i.test(round) && !/bronze/i.test(round);
  const isBronze = /bronze/i.test(round);

  function medalIcon(side: 'A' | 'B'): React.ReactNode {
    if (!match.winner || match.winner !== side) return null;
    if (isFinal) return match.winner === side ? <span className="text-[14px] leading-none">🥇</span> : <span className="text-[14px] leading-none">🥈</span>;
    if (isBronze) return <span className="text-[14px] leading-none">🥉</span>;
    return <img src="/trophy.png" alt="winner" width={14} height={14} className="shrink-0" />;
  }

  const winnerA = match.winner === 'A';
  const winnerB = match.winner === 'B';

  const [firstA, surnameA] = splitName(match.archerA.name);
  const [firstB, surnameB] = splitName(match.archerB.name);

  const avgA = match.archerA.avgMatch;
  const avgB = match.archerB.avgMatch;
  const hasAvg = avgA != null || avgB != null;

  const hasSets = match.archerA.endScores.length > 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Archer cards — two independent cards, VS badge floating between */}
      <div className="relative flex flex-col gap-2">
        {/* Archer A */}
        <div className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border bg-[var(--bg-card)] ${
          winnerA ? 'border-[var(--accent-red)]/60 bg-[var(--bg-card)]' : 'border-[var(--border)] bg-[var(--bg-card)]'
        }`}>
          <div className="flex-1 min-w-0">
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
          </div>
          <div className="flex flex-col items-end shrink-0">
            <span className={`text-[32px] font-black tabular-nums leading-none ${winnerA ? 'text-[var(--accent-red)]' : 'text-[var(--text-secondary)]'}`}>
              {match.archerA.setScore ?? '-'}
            </span>
            <span className="text-[9px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mt-0.5">pts</span>
          </div>
        </div>

        {/* VS badge — absolute center between the two cards */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="px-3 py-1 rounded-full bg-[var(--bg-secondary)] border border-[var(--border)]">
            <span className="text-[10px] font-black text-[var(--text-muted)] tracking-widest uppercase">vs</span>
          </div>
        </div>

        {/* Archer B */}
        <div className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border bg-[var(--bg-card)] ${
          winnerB ? 'border-[var(--accent-blue)]/60 bg-[var(--bg-card)]' : 'border-[var(--border)] bg-[var(--bg-card)]'
        }`}>
          <div className="flex-1 min-w-0">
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
          </div>
          <div className="flex flex-col items-end shrink-0">
            <span className={`text-[32px] font-black tabular-nums leading-none ${winnerB ? 'text-[var(--accent-blue)]' : 'text-[var(--text-secondary)]'}`}>
              {match.archerB.setScore ?? '-'}
            </span>
            <span className="text-[9px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mt-0.5">pts</span>
          </div>
        </div>
      </div>

      {/* Set by set */}
      {hasSets && (
        <div className="flex flex-col gap-2">
          <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest text-center">Set by set</p>
          <div className="flex justify-center overflow-x-auto scrollbar-none" style={{ scrollbarWidth: 'none' }}>
          <div className="flex items-start gap-2 shrink-0">
            {/* Score columns */}
            {match.archerA.endScores.map((scoreA, i) => {
              const scoreB = match.archerB.endScores[i] ?? 0;
              const aWins = scoreA > scoreB;
              const bWins = scoreB > scoreA;
              return (
                <div key={i} className="flex flex-col items-center gap-1 shrink-0 min-w-[44px]">
                  <span className="text-[10px] text-[var(--text-muted)] font-semibold h-5 flex items-center">S{i + 1}</span>
                  <div className={`w-full flex items-center justify-center rounded-xl py-2.5 border text-[15px] font-black tabular-nums ${
                    aWins
                      ? 'bg-[var(--accent-red)] border-[var(--accent-red)] text-white'
                      : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
                  }`}>{scoreA}</div>
                  <div className={`w-full flex items-center justify-center rounded-xl py-2.5 border text-[15px] font-black tabular-nums ${
                    bWins
                      ? 'bg-[var(--accent-blue)] border-[var(--accent-blue)] text-white'
                      : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
                  }`}>{scoreB}</div>
                </div>
              );
            })}

            {/* Sets total */}
            <div className="flex flex-col items-center gap-1 shrink-0 min-w-[44px]">
              <span className="text-[10px] text-[var(--text-muted)] font-semibold h-5 flex items-center">Pts</span>
              <div className={`w-full flex items-center justify-center rounded-xl py-2.5 border text-[15px] font-black tabular-nums ${
                winnerA
                  ? 'bg-[var(--accent-red)] border-[var(--accent-red)] text-white'
                  : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
              }`}>{match.archerA.setScore ?? '-'}</div>
              <div className={`w-full flex items-center justify-center rounded-xl py-2.5 border text-[15px] font-black tabular-nums ${
                winnerB
                  ? 'bg-[var(--accent-blue)] border-[var(--accent-blue)] text-white'
                  : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'
              }`}>{match.archerB.setScore ?? '-'}</div>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* Avg arrow bar */}
      {hasAvg && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[16px] font-black tabular-nums text-[var(--accent-red)]">
              {avgA?.toFixed(2) ?? '—'}
            </span>
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest">Avg Arrow</span>
            <span className="text-[16px] font-black tabular-nums text-[var(--accent-blue)]">
              {avgB?.toFixed(2) ?? '—'}
            </span>
          </div>
          {/* Bar: red from left, blue from right — proportional share */}
          {avgA != null && avgB != null && (avgA + avgB) > 0 && (
            <div className="relative h-1.5 rounded-full overflow-hidden flex">
              <div
                className="h-full bg-[var(--accent-red)] rounded-l-full"
                style={{ width: `${(avgA / (avgA + avgB)) * 100}%` }}
              />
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
      {/* Match nav */}
      <div className="flex items-center justify-between pb-3">
        <div className="skeleton w-7 h-7 rounded" />
        <div className="skeleton h-2.5 w-24 rounded" />
        <div className="skeleton w-7 h-7 rounded" />
      </div>
      {/* Two archer cards + VS */}
      <div className="relative flex flex-col gap-2">
        <div className="skeleton h-[82px] rounded-2xl" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="skeleton w-14 h-6 rounded-full" />
        </div>
        <div className="skeleton h-[82px] rounded-2xl" />
      </div>
      {/* Set by set */}
      <div className="mt-4 flex flex-col gap-2">
        <div className="skeleton h-2.5 w-20 rounded mx-auto" />
        <div className="flex gap-2 justify-center mt-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1 items-center">
              <div className="skeleton h-2.5 w-10 rounded" />
              <div className="skeleton h-10 w-10 rounded-xl" />
              <div className="skeleton h-10 w-10 rounded-xl" />
            </div>
          ))}
        </div>
      </div>
      {/* Avg bar */}
      <div className="mt-4 flex flex-col gap-2">
        <div className="flex justify-between">
          <div className="skeleton h-5 w-12 rounded" />
          <div className="skeleton h-2.5 w-20 rounded" />
          <div className="skeleton h-5 w-12 rounded" />
        </div>
        <div className="skeleton h-1.5 rounded-full w-full" />
      </div>
    </div>
  );
}

export function MobileBracketViewer() {
  const { selectedId, selectedCode, allEvents, eventsLoaded } = useSelectedTournament();
  const [data, setData] = useState<BracketResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeCode, setActiveCode] = useState('');
  const [activeRound, setActiveRound] = useState('');
  const [matchIdx, setMatchIdx] = useState(0);

  const bracketEvents = allEvents.filter(e => e.availableResults.includes('bracket'));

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
        const rounds = Array.from(new Set(d.matches.map((m: BracketMatch) => m.round))) as string[];
        const firstLive = rounds.find(r =>
          d.matches.some((m: BracketMatch) => m.round === r && (m.archerA.name?.trim() || m.archerB.name?.trim()))
        ) ?? rounds[0] ?? '';
        setActiveRound(firstLive);
        setMatchIdx(0);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [selectedId, activeCode]);

  if (!selectedId) return (
    <div className="flex items-center justify-center py-12 text-[13px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  if (!eventsLoaded) return (
    <div className="flex flex-col pb-6">
      {/* Category divider + pills */}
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
      {/* Round divider + pills */}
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

  const allRounds = data ? Array.from(new Set(data.matches.map(m => m.round))) as string[] : [];
  const roundMatches = data ? data.matches.filter(m => m.round === activeRound) : [];
  const namedMatches = roundMatches.filter(m => m.archerA.name?.trim() || m.archerB.name?.trim());
  const match = namedMatches[matchIdx] ?? namedMatches[0];
  const totalMatches = namedMatches.length;

  return (
    <div className="flex flex-col">
      {/* Event selector */}
      {bracketEvents.length > 1 && (
        <>
          <div className="flex items-center gap-3 px-4 pt-4 pb-2 shrink-0">
            <div className="flex-1 h-px bg-[var(--border)]" />
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest shrink-0">Category</span>
            <div className="flex-1 h-px bg-[var(--border)]" />
          </div>
          <div className="overflow-x-auto px-4 pb-3 shrink-0 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
            <div className="flex gap-1.5 w-max">
            {bracketEvents.map(e => (
              <button
                key={e.code}
                onClick={() => setActiveCode(e.code)}
                className={`px-3 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                  activeCode === e.code
                    ? 'bg-[var(--accent-navy)] border-[var(--accent-navy)] text-white'
                    : 'bg-[var(--bg-hover)] border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >{e.code}</button>
            ))}
            </div>
          </div>
        </>
      )}

      {/* Round tabs */}
      <div className="flex items-center gap-3 px-4 pt-2 pb-2 shrink-0">
        <div className="flex-1 h-px bg-[var(--border)]" />
        <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest shrink-0">Round</span>
        <div className="flex-1 h-px bg-[var(--border)]" />
      </div>
      <div className="overflow-x-auto px-4 pb-3 shrink-0 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
        <div className="flex gap-2 w-max">
        {allRounds.map(round => (
          <button
            key={round}
            onClick={() => { setActiveRound(round); setMatchIdx(0); }}
            className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeRound === round
                ? 'bg-[var(--accent-navy)] text-white'
                : 'bg-[var(--bg-hover)] text-[var(--text-secondary)] border border-[var(--border)]'
            }`}
          >
            {round}
          </button>
        ))}
        </div>
      </div>

      {/* Match nav + card — skeleton while loading */}
      {loading ? (
        <MatchCardSkeleton />
      ) : match ? (
        <>
          <div className="flex items-center justify-between px-4 pb-3 shrink-0">
            <button
              onClick={() => setMatchIdx(i => Math.max(0, i - 1))}
              disabled={matchIdx === 0 || totalMatches <= 1}
              className="w-7 h-7 flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-25 cursor-pointer disabled:cursor-default transition-opacity"
            >
              <ChevronLeft size={18} strokeWidth={2.5} />
            </button>
            <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-widest">
              Match {matchIdx + 1}{totalMatches > 1 ? ` / ${totalMatches}` : ''}
            </span>
            <button
              onClick={() => setMatchIdx(i => Math.min(totalMatches - 1, i + 1))}
              disabled={matchIdx >= totalMatches - 1 || totalMatches <= 1}
              className="w-7 h-7 flex items-center justify-center text-[var(--text-secondary)] disabled:opacity-25 cursor-pointer disabled:cursor-default transition-opacity"
            >
              <ChevronRight size={18} strokeWidth={2.5} />
            </button>
          </div>
          <div className="px-4 pb-8">
            <MatchCard match={match} round={activeRound} />
          </div>
        </>
      ) : (
        <div className="px-4 py-8 text-center text-[13px] text-[var(--text-muted)]">
          No matches in this round yet
        </div>
      )}
    </div>
  );
}
