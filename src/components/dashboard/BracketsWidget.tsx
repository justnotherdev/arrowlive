'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { BracketMatch, BracketResults } from '@/core/types';

type Discipline = 'recurve' | 'compound' | 'barebow';

function getCategoryDiscipline(cat: string): Discipline {
  if (cat.toUpperCase().startsWith('C')) return 'compound';
  if (cat.toUpperCase().startsWith('BB')) return 'barebow';
  return 'recurve';
}

export function BracketsWidget({ data, activeCode }: { data: BracketResults; activeCode: string }) {
  const [activeRound, setActiveRound] = useState(() => {
    const rounds = Array.from(new Set(data.matches.map((m: BracketMatch) => m.round)));
    return rounds.find(r =>
      data.matches.some(m => m.round === r && (m.archerA.name?.trim() || m.archerB.name?.trim()))
    ) ?? rounds[0] ?? '';
  });
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);

  const discipline = getCategoryDiscipline(activeCode);
  const allRounds = Array.from(new Set(data.matches.map(m => m.round)));
  const roundMatches = data.matches.filter(m => m.round === activeRound);
  const match = roundMatches[activeMatchIdx] ?? roundMatches[0];

  const isFinal = /final/i.test(activeRound) && !/bronze/i.test(activeRound);
  const isBronze = /bronze/i.test(activeRound);
  function medalFor(side: 'A' | 'B'): string | null {
    if (!match?.winner) return null;
    if (isFinal) {
      if (match.winner === side) return '🥇';
      return '🥈';
    }
    if (isBronze && match.winner === side) return '🥉';
    return null;
  }

  return (
    <div className="flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3 pb-2 border-b border-[var(--border)] shrink-0">
        <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Brackets</span>
        <div className="relative">
          <select
            value={`${activeRound}__${activeMatchIdx}`}
            onChange={e => {
              const [round, idx] = e.target.value.split('__');
              setActiveRound(round);
              setActiveMatchIdx(parseInt(idx, 10));
            }}
            className="appearance-none bg-[var(--bg-hover)] border border-[var(--border)] rounded-lg px-2.5 py-1 text-[11px] text-[var(--text-primary)] outline-none cursor-pointer pr-6"
          >
            {allRounds.flatMap(round => {
              const ms = data.matches.filter(m => m.round === round);
              return ms
                .map((m, i) => ({ m, i }))
                .filter(({ m }) => m.archerA.name?.trim() || m.archerB.name?.trim())
                .map(({ m, i }) => {
                  const aName = m.archerA.name?.trim() ? m.archerA.name.trim().split(' ').slice(-1)[0] : 'TBD';
                  const bName = m.archerB.name?.trim() ? m.archerB.name.trim().split(' ').slice(-1)[0] : 'TBD';
                  const label = ms.length === 1 ? `${round} · ${aName} vs ${bName}` : `${round} M${i + 1} · ${aName} vs ${bName}`;
                  return <option key={`${round}__${i}`} value={`${round}__${i}`} style={{ background: 'var(--bg-secondary)' }}>{label}</option>;
                });
            })}
          </select>
          <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
        </div>
      </div>

      {match && (match.archerA.name?.trim() || match.archerB.name?.trim()) && (
        <div className="flex flex-col overflow-hidden p-3 py-5">
          <div className="flex flex-col md:grid md:grid-cols-[1fr_48px_1fr] gap-3 mb-3">
            {/* Mobile layout: cards + right-side bracket connector */}
            <div className="flex md:hidden gap-0">
              <div className="flex flex-col flex-1 gap-2 min-w-0">
                <div className={`flex items-center gap-2 p-2 rounded-xl border ${match.winner === 'A' ? 'border-[var(--accent-red)]/40' : 'border-[var(--border)]'} bg-[var(--bg-hover)] min-w-0`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {medalFor('A') ? <span className="text-[14px] shrink-0">{medalFor('A')}</span> : match.winner === 'A' && <img src="/trophy.png" alt="winner" width={13} height={13} className="shrink-0" />}
                      <p className="text-[13px] font-bold text-[var(--text-primary)] leading-snug truncate">{match.archerA.name}</p>
                    </div>
                    <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {match.archerA.clubName ?? match.archerA.clubCode ?? ''}
                      {match.archerA.seed ? ` · #${match.archerA.seed}` : ''}
                    </p>
                  </div>
                  <span className={`text-[28px] font-black shrink-0 tabular-nums ${match.winner === 'A' ? 'text-[var(--accent-red)]' : 'text-[var(--text-secondary)]'}`}>
                    {match.archerA.setScore ?? '-'}
                  </span>
                </div>
                <div className={`flex items-center gap-2 p-2 rounded-xl border ${match.winner === 'B' ? 'border-[var(--accent-blue)]/40' : 'border-[var(--border)]'} bg-[var(--bg-hover)] min-w-0`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[13px] font-bold text-[var(--text-primary)] leading-snug truncate">{match.archerB.name}</p>
                      {medalFor('B') ? <span className="text-[14px] shrink-0">{medalFor('B')}</span> : match.winner === 'B' && <img src="/trophy.png" alt="winner" width={13} height={13} className="shrink-0" />}
                    </div>
                    <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 truncate">
                      {match.archerB.seed ? `#${match.archerB.seed} · ` : ''}
                      {match.archerB.clubName ?? match.archerB.clubCode ?? ''}
                    </p>
                  </div>
                  <span className={`text-[28px] font-black shrink-0 tabular-nums ${match.winner === 'B' ? 'text-[var(--accent-blue)]' : 'text-[var(--text-secondary)]'}`}>
                    {match.archerB.setScore ?? '-'}
                  </span>
                </div>
              </div>
              {/* Bracket connector */}
              <div className="flex flex-col items-center w-8 shrink-0 ml-1">
                <div className="flex-1 flex flex-col items-start w-full">
                  <div className="flex-1 border-r border-t border-[var(--border)] w-1/2 rounded-tr-md" />
                </div>
                <span className="text-[10px] font-bold text-[var(--text-muted)] shrink-0 py-0.5">VS</span>
                <div className="flex-1 flex flex-col items-start w-full">
                  <div className="flex-1 border-r border-b border-[var(--border)] w-1/2 rounded-br-md" />
                </div>
              </div>
            </div>

            {/* Desktop layout: original 3-column grid */}
            <div className={`hidden md:flex items-center gap-2 p-2 rounded-xl border ${match.winner === 'A' ? 'border-[var(--accent-red)]/40' : 'border-[var(--border)]'} bg-[var(--bg-hover)] min-w-0`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  {medalFor('A') ? <span className="text-[14px] shrink-0">{medalFor('A')}</span> : match.winner === 'A' && <img src="/trophy.png" alt="winner" width={13} height={13} className="shrink-0" />}
                  <p className="text-[13px] font-bold text-[var(--text-primary)] leading-snug truncate">{match.archerA.name}</p>
                </div>
                <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 truncate">
                  {match.archerA.clubName ?? match.archerA.clubCode ?? ''}
                  {match.archerA.seed ? ` · #${match.archerA.seed}` : ''}
                </p>
              </div>
              <span className={`text-[28px] font-black shrink-0 tabular-nums ${match.winner === 'A' ? 'text-[var(--accent-red)]' : 'text-[var(--text-secondary)]'}`}>
                {match.archerA.setScore ?? '-'}
              </span>
            </div>
            <div className="hidden md:flex items-center justify-center">
              <span className="text-[11px] font-bold text-[var(--text-muted)]">VS</span>
            </div>
            <div className={`hidden md:flex items-center gap-2 p-2 rounded-xl border ${match.winner === 'B' ? 'border-[var(--accent-blue)]/40' : 'border-[var(--border)]'} bg-[var(--bg-hover)] min-w-0`}>
              <span className={`text-[28px] font-black shrink-0 tabular-nums ${match.winner === 'B' ? 'text-[var(--accent-blue)]' : 'text-[var(--text-secondary)]'}`}>
                {match.archerB.setScore ?? '-'}
              </span>
              <div className="flex-1 min-w-0 text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <p className="text-[13px] font-bold text-[var(--text-primary)] leading-snug truncate">{match.archerB.name}</p>
                  {medalFor('B') ? <span className="text-[14px] shrink-0">{medalFor('B')}</span> : match.winner === 'B' && <img src="/trophy.png" alt="winner" width={13} height={13} className="shrink-0" />}
                </div>
                <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 truncate">
                  {match.archerB.seed ? `#${match.archerB.seed} · ` : ''}
                  {match.archerB.clubName ?? match.archerB.clubCode ?? ''}
                </p>
              </div>
            </div>
          </div>

          {(match.archerA.avgMatch != null || match.archerB.avgMatch != null) && (
            <div className="grid grid-cols-[1fr_auto_1fr] gap-x-2 mb-4">
              <span className="text-right text-[12px] font-semibold tabular-nums text-[var(--accent-red)]">
                {match.archerA.avgMatch != null ? match.archerA.avgMatch.toFixed(2) : '—'}
              </span>
              <span className="text-center text-[10px] text-[var(--text-muted)] w-12">Avg</span>
              <span className="text-left text-[12px] font-semibold tabular-nums text-[var(--accent-blue)]">
                {match.archerB.avgMatch != null ? match.archerB.avgMatch.toFixed(2) : '—'}
              </span>
            </div>
          )}

          {match.archerA.endScores.length > 0 && (
            <div className="flex-1 flex flex-col min-h-0">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider mb-2">Set by set</p>
              <div className="flex gap-2 overflow-x-auto pb-1 justify-center">
                {match.archerA.endScores.map((scoreA, i) => {
                  const scoreB = match.archerB.endScores[i] ?? 0;
                  const aWinsSet = scoreA > scoreB;
                  const bWinsSet = scoreB > scoreA;
                  return (
                    <div key={i} className="flex flex-col items-center shrink-0 min-w-[54px]">
                      <span className="text-[9px] text-[var(--text-muted)] mb-1.5">S{i + 1}</span>
                      <div className="w-full flex flex-col gap-1">
                        <div className={`px-2 py-2 rounded-md text-center border ${aWinsSet ? 'bg-[var(--accent-red)] border-[var(--accent-red)] text-white font-bold' : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'}`}>
                          <span className="text-[18px] tabular-nums">{scoreA}</span>
                        </div>
                        <div className={`px-2 py-2 rounded-md text-center border ${bWinsSet ? 'bg-[var(--accent-blue)] border-[var(--accent-blue)] text-white font-bold' : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'}`}>
                          <span className="text-[18px] tabular-nums">{scoreB}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="w-px bg-[var(--border)] shrink-0 mx-1" />
                <div className="flex flex-col items-center shrink-0 min-w-[54px]">
                  <span className="text-[9px] text-[var(--text-muted)] mb-1.5">Sets</span>
                  <div className="w-full flex flex-col gap-1">
                    <div className={`px-2 py-2 rounded-md text-center border ${match.winner === 'A' ? 'bg-[var(--accent-red)] border-[var(--accent-red)] text-white font-bold' : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'}`}>
                      <span className="text-[18px] tabular-nums">{match.archerA.setScore ?? '-'}</span>
                    </div>
                    <div className={`px-2 py-2 rounded-md text-center border ${match.winner === 'B' ? 'bg-[var(--accent-blue)] border-[var(--accent-blue)] text-white font-bold' : 'bg-[var(--bg-card)] border-[var(--border)] text-[var(--text-secondary)]'}`}>
                      <span className="text-[18px] tabular-nums">{match.archerB.setScore ?? '-'}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center gap-4 mt-2 text-[10px] text-[var(--text-muted)]">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-red)] inline-block" />{match.archerA.name.trim().split(' ').slice(-1)[0]}</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[var(--accent-blue)] inline-block" />{match.archerB.name.trim().split(' ').slice(-1)[0]}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
