'use client';

import { useSelectedTournament } from './SelectedTournamentContext';

const DISCIPLINE_COLORS: Record<string, string> = {
  recurve: 'var(--accent-navy)',
  compound: 'var(--accent-gold)',
  barebow: '#7c6f9f',
};

const GENDER_LABEL: Record<string, string> = {
  men: 'M', women: 'W', mixed: 'X',
};

function disciplineColor(d: string | null) {
  return DISCIPLINE_COLORS[d ?? ''] ?? 'var(--text-muted)';
}

export function EventBreakdown() {
  const { allEvents, eventsLoaded, selectedCode, setSelectedCode } = useSelectedTournament();

  const individual = allEvents.filter(e => !e.isTeam);
  const team = allEvents.filter(e => e.isTeam);

  if (!eventsLoaded) return (
    <div className="px-4 py-3 flex flex-col gap-3">
      <div className="skeleton h-2.5 w-24 rounded" />
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-6 rounded-lg" style={{ width: `${40 + (i * 11) % 24}px` }} />
        ))}
      </div>
    </div>
  );

  if (individual.length === 0) return (
    <div className="flex items-center justify-center h-full text-[11px] text-[var(--text-muted)] px-4 py-3">
      No events
    </div>
  );

  return (
    <div className="px-4 py-3 flex flex-col gap-2.5">
      <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Events</span>

      <div className="flex flex-wrap gap-1.5">
        {individual.map(e => {
          const active = e.code === selectedCode;
          const color = disciplineColor(e.discipline);
          const hasResults = e.availableResults.includes('qualification');
          return (
            <button
              key={e.code}
              onClick={() => hasResults && setSelectedCode(e.code)}
              title={e.name}
              className={`flex items-center gap-1 px-2 py-1 min-h-[36px] rounded-lg text-[11px] font-medium transition-colors border ${
                active
                  ? 'text-white border-transparent'
                  : hasResults
                    ? 'bg-[var(--bg-hover)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-muted)] cursor-pointer'
                    : 'bg-[var(--bg-hover)] border-[var(--border)] text-[var(--text-muted)] cursor-default opacity-50'
              }`}
              style={active ? { background: color, borderColor: color } : undefined}
            >
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: active ? 'white' : color }} />
              {e.code}
            </button>
          );
        })}
      </div>

      {team.length > 0 && (
        <>
          <span className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">Team</span>
          <div className="flex flex-wrap gap-1.5">
            {team.map(e => (
              <span
                key={e.code}
                title={e.name}
                className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium bg-[var(--bg-hover)] border border-[var(--border)] text-[var(--text-muted)]"
              >
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: disciplineColor(e.discipline) }} />
                {e.code}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
