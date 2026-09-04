'use client';

import { useEffect } from 'react';
import { saveRecentTournament } from '@/components/dashboard/RecentTournaments';
import type { Tournament } from '@/types/api';

export function TrackVisit({ tournament }: { tournament: Tournament }) {
  useEffect(() => {
    saveRecentTournament({
      id: tournament.id,
      name: tournament.name ?? tournament.id,
      location: tournament.location,
      date: tournament.date,
    });
  }, [tournament]);

  return null;
}
