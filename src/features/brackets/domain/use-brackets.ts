'use client';

import { useState, useEffect } from 'react';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import { fetchBracketResults } from '../data/brackets-repository';
import type { BracketResults, BracketMatch } from '@/core/types';

export interface UseBracketsState {
  data: BracketResults | null;
  loading: boolean;
  error: string;
  activeCode: string;
  activeRound: string;
  matchIdx: number;
  allRounds: string[];
  roundMatches: BracketMatch[];
  namedMatches: BracketMatch[];
  setActiveCode: (code: string) => void;
  setActiveRound: (round: string) => void;
  setMatchIdx: (idx: number | ((prev: number) => number)) => void;
  refresh: () => void;
}

export function useBrackets(): UseBracketsState {
  const { selectedId, selectedCode, allEvents, eventsLoaded, competitionType } = useSelectedTournament();
  const [data, setData] = useState<BracketResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeCode, setActiveCode] = useState('');
  const [activeRound, setActiveRound] = useState('');
  const [matchIdx, setMatchIdx] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isBust, setIsBust] = useState(false);

  const refresh = () => { setIsBust(true); setRefreshKey(k => k + 1); };

  const bracketEvents = allEvents.filter(e => {
    if (!e.availableResults.includes('bracket')) return false;
    if (competitionType === 'individual') return !e.isTeam;
    if (competitionType === 'mixed') return e.isTeam && e.gender === 'mixed';
    return e.isTeam && e.gender !== 'mixed';
  });

  useEffect(() => {
    if (!eventsLoaded) return;
    const code = bracketEvents.some(e => e.code === selectedCode)
      ? selectedCode
      : (bracketEvents[0]?.code ?? '');

    async function syncActiveCode() {
      setActiveCode(code);
    }

    void syncActiveCode();
  }, [eventsLoaded, selectedCode, allEvents]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedId || !activeCode) return;

    let cancelled = false;
    const tournamentId = selectedId;
    const eventCode = activeCode;
    const bust = isBust;

    async function loadBrackets() {
      setLoading(true);
      setData(null);
      setError('');

      try {
        const d = await fetchBracketResults(tournamentId, eventCode, bust);
        if (cancelled) return;
        setData(d);
        const rounds = Array.from(new Set(d.matches.map((m: BracketMatch) => m.round))) as string[];
        setActiveRound(prev => {
          if (prev && rounds.includes(prev)) return prev;
          return rounds.find(r =>
            d.matches.some((m: BracketMatch) => m.round === r && (m.archerA.name?.trim() || m.archerB.name?.trim())),
          ) ?? rounds[0] ?? '';
        });
        setMatchIdx(0);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Unable to load brackets');
      } finally {
        if (!cancelled) {
          setLoading(false);
          setIsBust(false);
        }
      }
    }

    void loadBrackets();
    return () => { cancelled = true; };
  }, [selectedId, activeCode, refreshKey]);

  const allRounds = data ? (Array.from(new Set(data.matches.map(m => m.round))) as string[]) : [];
  const roundMatches = data ? data.matches.filter(m => m.round === activeRound) : [];
  const namedMatches = roundMatches.filter(m => m.archerA.name?.trim() || m.archerB.name?.trim());

  return {
    data,
    loading,
    error,
    activeCode,
    activeRound,
    matchIdx,
    allRounds,
    roundMatches,
    namedMatches,
    setActiveCode,
    setActiveRound,
    setMatchIdx,
    refresh,
  };
}
