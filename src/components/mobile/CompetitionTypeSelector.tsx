'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import type { CompetitionType } from '@/components/dashboard/SelectedTournamentContext';
import { BottomSheetPicker } from './BottomSheetPicker';

const LABELS: Record<CompetitionType, string> = {
  individual: 'Individual',
  team: 'Teams',
  mixed: 'Mixed Team',
};

interface Props {
  availableTypes: CompetitionType[];
}

export function CompetitionTypeSelector({ availableTypes }: Props) {
  const { competitionType, setCompetitionType, allEvents, setSelectedCode } = useSelectedTournament();
  const [open, setOpen] = useState(false);

  if (availableTypes.length <= 1) return null;

  function handleChange(type: CompetitionType) {
    setCompetitionType(type);
    const next = eventsForType(allEvents, type);
    if (next.length > 0) setSelectedCode(next[0].code);
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-between w-full bg-[var(--bg-hover)] border border-[var(--border)] rounded-lg pl-3 pr-3 py-2 text-[12px] font-medium text-[var(--text-secondary)] cursor-pointer min-h-[40px]"
      >
        <span>{LABELS[competitionType]}</span>
        <ChevronDown size={13} className="text-[var(--text-muted)] shrink-0" />
      </button>
      {open && (
        <BottomSheetPicker
          title="Event"
          options={availableTypes.map(t => ({ value: t, label: LABELS[t] }))}
          value={competitionType}
          onChange={v => handleChange(v as CompetitionType)}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function eventsForType(
  allEvents: import('@/components/dashboard/SelectedTournamentContext').TournamentEvent[],
  type: CompetitionType,
) {
  if (type === 'individual') return allEvents.filter(e => !e.isTeam);
  if (type === 'mixed') return allEvents.filter(e => e.isTeam && e.gender === 'mixed');
  return allEvents.filter(e => e.isTeam && e.gender !== 'mixed');
}
