'use client';

import { useState, useEffect } from 'react';
import { FavoriteTournaments, getFavorites } from '@/components/dashboard/FavoriteTournaments';
import { BracketsWidgetLoader } from '@/components/dashboard/BracketsWidgetLoader';
import { SelectedTournamentProvider } from '@/components/dashboard/SelectedTournamentContext';
import { QualificationLeaderboard } from '@/components/dashboard/QualificationLeaderboard';
import { TournamentInfo } from '@/components/dashboard/TournamentInfo';
import { EventBreakdown } from '@/components/dashboard/EventBreakdown';
import { TopClubs } from '@/components/dashboard/TopClubs';
import { OngoingCompetitions } from '@/components/dashboard/OngoingCompetitions';
import { MobileDashboard } from '@/components/mobile/MobileDashboard';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export default function DashboardPage() {
  const [defaultId, setDefaultId] = useState<string | null>(null);

  useEffect(() => {
    if (defaultId) return;

    async function loadDefaultTournament() {
      const favoriteId = getFavorites()[0]?.id ?? null;
      if (favoriteId) {
        setDefaultId(favoriteId);
        return;
      }

      try {
        const res = await fetch(`${API}/api/v1/tournaments`);
        const d = await res.json();
        const first = d.tournaments?.[0]?.id ?? null;
        if (first) setDefaultId(first);
      } catch {}
    }

    void loadDefaultTournament();
  }, [defaultId]);

  return (
    <SelectedTournamentProvider defaultId={defaultId}>
      {/* Mobile layout */}
      <div className="flex md:hidden flex-1 min-h-0 w-full">
        <MobileDashboard />
      </div>

      {/* Desktop layout — unchanged */}
      <div className="hidden md:grid h-full gap-3 min-h-0 grid-cols-1 md:grid-cols-[1fr_2fr] lg:grid-cols-[1fr_3fr_1fr]">
        {/* Left column */}
        <div className="flex flex-col gap-3 min-h-0 min-w-0 overflow-hidden">
          <div className="shrink-0 card min-w-0 overflow-hidden">
            <TournamentInfo />
          </div>
          <div className="flex-1 card overflow-hidden min-w-0">
            <FavoriteTournaments />
          </div>
          <div className="flex-1 card min-w-0 overflow-hidden">
            <EventBreakdown />
          </div>
        </div>

        {/* Center column */}
        <div className="flex flex-col gap-3 min-h-0 min-w-0 overflow-hidden">
          <div className="card min-w-0 overflow-hidden flex-1">
            <QualificationLeaderboard />
          </div>
          <div className="shrink-0 card min-w-0 overflow-hidden">
            <BracketsWidgetLoader />
          </div>
        </div>

        {/* Right column */}
        <div className="hidden lg:flex flex-col gap-3 min-h-0 min-w-0 overflow-hidden">
          <div className="flex-1 card overflow-hidden min-w-0">
            <OngoingCompetitions />
          </div>
          <div className="flex-1 card min-w-0 overflow-hidden">
            <TopClubs />
          </div>
        </div>
      </div>
    </SelectedTournamentProvider>
  );
}
