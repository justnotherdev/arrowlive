'use client';

import { useState, useEffect } from 'react';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import {
  fetchQualificationResults,
  fetchQualificationArrows,
} from '../data/qualification-repository';
import type { QualResult, QualificationLiveStatus } from './types';
import type { AthleteArrows, QualificationArrowsResponse } from '@/core/types';

export interface UseQualificationState {
  results: QualResult[];
  liveStatus: QualificationLiveStatus | null;
  arrowData: QualificationArrowsResponse | null;
  loading: boolean;
  error: string | null;
  detailAthlete: AthleteArrows | null;
  selectedDiscipline: string | null;
  openDetail: (displayName: string) => void;
  closeDetail: () => void;
  refresh: () => void;
}

export function useQualification(): UseQualificationState {
  const {
    selectedId,
    selectedCode,
    allEvents,
  } = useSelectedTournament();

  const [results, setResults] = useState<QualResult[]>([]);
  const [liveStatus, setLiveStatus] = useState<QualificationLiveStatus | null>(null);
  const [arrowData, setArrowData] = useState<QualificationArrowsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detailAthlete, setDetailAthlete] = useState<AthleteArrows | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const [isBust, setIsBust] = useState(false);

  // Fetch results + arrows
  useEffect(() => {
    if (!selectedId || !selectedCode) return;

    let cancelled = false;
    const tournamentId = selectedId;
    const eventCode = selectedCode;
    const bust = isBust;

    async function loadQualification() {
      setLoading(true);
      setError(null);
      setArrowData(null);
      setDetailAthlete(null);

      try {
        const [qualData, arrowsData] = await Promise.all([
          fetchQualificationResults(tournamentId, eventCode, bust),
          fetchQualificationArrows(tournamentId, eventCode, bust),
        ]);
        if (cancelled) return;

        setResults(qualData.results);
        setLiveStatus(qualData.liveStatus);
        if (arrowsData) setArrowData(arrowsData);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Unable to load qualification');
      } finally {
        if (!cancelled) {
          setLoading(false);
          setIsBust(false);
        }
      }
    }

    void loadQualification();
    return () => { cancelled = true; };
  }, [selectedId, selectedCode, refreshTick]);

  const selectedDiscipline = allEvents.find(e => e.code === selectedCode)?.discipline ?? null;

  function refresh() {
    setIsBust(true);
    setRefreshTick(t => t + 1);
  }

  function openDetail(displayName: string) {
    if (!arrowData) return;
    const nameParts = displayName.toLowerCase().split(' ').filter(Boolean);
    const match =
      arrowData.athletes.find(a => nameParts.every(p => a.name.toLowerCase().includes(p))) ??
      arrowData.athletes.find(a => a.name.toLowerCase().includes(nameParts[nameParts.length - 1]));
    if (match) setDetailAthlete(match);
  }

  function closeDetail() {
    setDetailAthlete(null);
  }

  return {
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
  };
}
