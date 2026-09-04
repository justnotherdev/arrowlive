import type { Tournament, TournamentEvents } from '@/core/types';
import Image from 'next/image';
import { MapPin, Calendar } from 'lucide-react';
import { FavoriteButton } from '@/components/shared/FavoriteButton';

function deriveLiveStatus(date: Tournament['date']): 'live' | 'upcoming' | 'completed' | null {
  if (!date?.start) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (today < date.start) return 'upcoming';
  if (date.end && today > date.end) return 'completed';
  return 'live';
}

function formatDateRange(date: Tournament['date']): string | null {
  if (!date?.start) return null;
  const fmt = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  if (!date.end || date.end === date.start) return fmt(date.start);
  return `${fmt(date.start)} – ${fmt(date.end)}`;
}

const PHASE_LABELS: Record<string, string> = {
  qualification: 'Qualification',
  'final-ranking': 'Final Ranking',
  bracket: 'Brackets',
};

interface Props {
  tournament: Tournament;
  events: TournamentEvents;
}

export function TournamentHeader({ tournament, events }: Props) {
  const status = deriveLiveStatus(tournament.date);
  const dateStr = formatDateRange(tournament.date);
  const phases = Array.from(new Set(events.events.flatMap(e => e.availableResults)));

  const initials = (tournament.name ?? 'T')
    .split(' ')
    .filter(w => /^[A-ZÁÉÍÓÚÑa-z]/.test(w))
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('');

  return (
    <div className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] overflow-hidden mb-2.5">
      {/* Session tabs */}
      <div className="flex items-center gap-0.5 px-5 border-b border-[var(--border)]">
        {status === 'live' && (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-[var(--accent-red-dim)] mr-3 my-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-red)] animate-pulse" />
            <span className="text-[var(--accent-red)] text-[10px] font-bold tracking-widest uppercase">Live</span>
          </div>
        )}
        {phases.map((phase, i) => (
          <button
            key={phase}
            className={[
              'px-3.5 py-3 text-[13px] font-medium transition-colors relative cursor-pointer',
              i === 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
            ].join(' ')}
          >
            {PHASE_LABELS[phase] ?? phase}
            {i === 0 && (
              <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] rounded-t-full bg-[var(--accent-red)]" />
            )}
          </button>
        ))}
      </div>

      {/* Tournament info */}
      <div className="px-5 py-4 flex items-center gap-4">
        {/* Emblem */}
        <div className="w-12 h-12 rounded-xl bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
          {tournament.emblemUrl ? (
            <Image
              src={tournament.emblemUrl}
              alt={tournament.name ?? 'Tournament'}
              width={48}
              height={48}
              className="object-contain w-full h-full"
            />
          ) : (
            <span className="text-base font-black italic text-[var(--accent-red)]">{initials}</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-[15px] font-semibold text-[var(--text-primary)] leading-snug truncate">
            {tournament.name ?? 'Tournament'}
          </h1>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            {tournament.location && (
              <span className="flex items-center gap-1 text-[12px] text-[var(--text-secondary)]">
                <MapPin size={11} />
                {tournament.location}
              </span>
            )}
            {dateStr && (
              <span className="flex items-center gap-1 text-[12px] text-[var(--text-secondary)]">
                <Calendar size={11} />
                {dateStr}
              </span>
            )}
            {tournament.organizer && (
              <span className="text-[12px] text-[var(--text-muted)] truncate max-w-[200px]">
                {tournament.organizer}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <FavoriteButton tournament={tournament} />
          <span className="text-[11px] text-[var(--text-muted)]">
            Powered by <span className="text-[var(--accent-red)] font-medium">IANSEO</span>
          </span>
          {status && (
            <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              status === 'live'
                ? 'bg-emerald-500/15 text-emerald-400'
                : status === 'upcoming'
                ? 'bg-blue-500/15 text-blue-400'
                : 'bg-[var(--bg-hover)] text-[var(--text-muted)]'
            }`}>
              {status === 'live' ? '● Live' : status === 'upcoming' ? 'Upcoming' : 'Completed'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
