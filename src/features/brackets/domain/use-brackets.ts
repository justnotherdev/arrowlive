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
}

export function useBrackets(): UseBracketsState {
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

    fetchBracketResults(selectedId, activeCode)
      .then(d => {
        setData(d);
        const rounds = Array.from(new Set(d.matches.map((m: BracketMatch) => m.round))) as string[];
        const firstLive =
          rounds.find(r =>
            d.matches.some((m: BracketMatch) => m.round === r && (m.archerA.name?.trim() || m.archerB.name?.trim())),
          ) ?? rounds[0] ?? '';
        setActiveRound(firstLive);
        setMatchIdx(0);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [selectedId, activeCode]);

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
  };
}
