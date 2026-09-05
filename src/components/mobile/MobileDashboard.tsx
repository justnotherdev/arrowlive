'use client';

import { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { MobileCompactTournamentSelector } from './MobileCompactTournamentSelector';
import { MobilePhaseTabs, type MobilePhase } from './MobilePhaseTabs';
import { MobileQualification } from '@/features/qualification/presentation/MobileQualification';
import { MobileBracketViewer } from '@/features/brackets/presentation/MobileBracketViewer';
import { CompetitionTypeSelector, eventsForType } from './CompetitionTypeSelector';
import { BottomSheetPicker } from './BottomSheetPicker';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import type { CompetitionType, TournamentEvent } from '@/components/dashboard/SelectedTournamentContext';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export function CategorySelector({ resultType }: { resultType?: 'qualification' | 'bracket' } = {}) {
  const { selectedCode, setSelectedCode, allEvents, competitionType } = useSelectedTournament();
  const [open, setOpen] = useState(false);

  const events = allEvents.filter(e => {
    if (resultType && !e.availableResults.includes(resultType)) return false;
    if (competitionType === 'individual') return !e.isTeam;
    if (competitionType === 'mixed') return e.isTeam && e.gender === 'mixed';
    return e.isTeam && e.gender !== 'mixed';
  });

  if (events.length === 0) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center justify-between w-full bg-[var(--bg-hover)] border border-[var(--border)] rounded-lg pl-3 pr-3 py-2 text-[12px] font-medium text-[var(--text-secondary)] cursor-pointer min-h-[40px]"
      >
        <span>{selectedCode}</span>
        <ChevronDown size={13} className="text-[var(--text-muted)] shrink-0" />
      </button>
      {open && (
        <BottomSheetPicker
          title="Category"
          options={events.map(e => ({ value: e.code, label: e.code }))}
          value={selectedCode}
          onChange={setSelectedCode}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

function useEventBootstrap() {
  const { selectedId, setSelectedCode, setAllEvents, setEventsLoaded } = useSelectedTournament();

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch(`${API}/api/v1/tournaments/${selectedId}/events`);
        const data = await res.json();
        if (cancelled) return;
        const events = (data.events ?? []) as TournamentEvent[];
        setAllEvents(events);
        setEventsLoaded(true);
        const qualEvents = events.filter(e => e.availableResults.includes('qualification'));
        if (qualEvents.length > 0) {
          const first = qualEvents.find(e => !e.isTeam) ?? qualEvents[0];
          setSelectedCode(first.code);
        }
      } catch {
        if (!cancelled) setEventsLoaded(true);
      }
    }

    void load();
    return () => { cancelled = true; };
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps
}

function SelectorRow({ availableTypes, phase }: { availableTypes: CompetitionType[]; phase?: MobilePhase }) {
  const resultType = phase === 'brackets' ? 'bracket' : phase === 'qualification' ? 'qualification' : undefined;
  return (
    <div className="bg-[var(--bg-primary)] shrink-0">
      <div className="flex items-center gap-3 px-4 pt-3 pb-2">
        <div className="flex-1 h-px bg-[var(--border)]" />
        <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest shrink-0">
          {availableTypes.length > 1 ? 'Event / Category' : 'Category'}
        </span>
        <div className="flex-1 h-px bg-[var(--border)]" />
      </div>
      <div className="px-4 pb-3 flex gap-2">
        {availableTypes.length > 1 && (
          <div className="flex-1">
            <CompetitionTypeSelector availableTypes={availableTypes} />
          </div>
        )}
        <div className="flex-1">
          <CategorySelector resultType={resultType} />
        </div>
      </div>
    </div>
  );
}

function MobileDashboardInner() {
  const [phase, setPhase] = useState<MobilePhase>('qualification');
  const { allEvents, eventsLoaded } = useSelectedTournament();

  useEventBootstrap();

  const availableTypes: CompetitionType[] = [];
  if (eventsLoaded) {
    if (eventsForType(allEvents, 'individual').length > 0) availableTypes.push('individual');
    if (eventsForType(allEvents, 'team').length > 0) availableTypes.push('team');
    if (eventsForType(allEvents, 'mixed').length > 0) availableTypes.push('mixed');
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 w-full">
      <div className="px-4 pt-3 pb-0 shrink-0">
        <MobileCompactTournamentSelector />
      </div>

      <div className="mt-3 shrink-0">
        <MobilePhaseTabs active={phase} onChange={setPhase} />
      </div>

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        {phase === 'qualification' ? (
          <MobileQualification selectorRow={<SelectorRow availableTypes={availableTypes} phase="qualification" />} />
        ) : (
          <MobileBracketViewer selectorRow={<SelectorRow availableTypes={availableTypes} phase="brackets" />} />
        )}
      </div>
    </div>
  );
}

export function MobileDashboard() {
  return <MobileDashboardInner />;
}
