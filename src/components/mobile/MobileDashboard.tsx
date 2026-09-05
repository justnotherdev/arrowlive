'use client';

import { useState, useEffect } from 'react';
import { MobileCompactTournamentSelector } from './MobileCompactTournamentSelector';
import { MobilePhaseTabs, type MobilePhase } from './MobilePhaseTabs';
import { MobileQualification } from '@/features/qualification/presentation/MobileQualification';
import { MobileBracketViewer } from '@/features/brackets/presentation/MobileBracketViewer';

export function MobileDashboard() {
  const [phase, setPhase] = useState<MobilePhase>('qualification');

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full">
      {/* Tournament selector */}
      <div className="px-4 pt-3 pb-0 shrink-0">
        <MobileCompactTournamentSelector />
      </div>

      {/* Phase tabs */}
      <div className="mt-3 shrink-0">
        <MobilePhaseTabs active={phase} onChange={setPhase} />
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {phase === 'qualification' ? (
          <MobileQualification />
        ) : (
          <MobileBracketViewer />
        )}
      </div>
    </div>
  );
}
