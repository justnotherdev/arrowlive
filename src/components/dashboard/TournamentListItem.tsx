'use client';

import { ExternalLink } from 'lucide-react';
import { useSelectedTournament } from './SelectedTournamentContext';
import { TournamentEmblem } from '@/components/shared/TournamentEmblem';

interface Props {
  id: string;
  name: string;
  country: string | null;
  updatedAt: string | null;
  selected: boolean;
}

export function TournamentListItem({ id, name, country, updatedAt, selected }: Props) {
  const { setSelectedId } = useSelectedTournament();

  return (
    <div className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
      selected ? 'bg-[var(--accent-navy-dim)] border border-[var(--accent-navy)]/30' : 'hover:bg-[var(--bg-hover)]'
    }`}>
      <button
        onClick={() => setSelectedId(id)}
        className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer text-left"
      >
        <div className="w-9 h-9 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
          <TournamentEmblem id={id} name={name} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-medium text-[var(--text-primary)] leading-snug">{name}</p>
          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
            {[country, updatedAt ? `Updated ${updatedAt}` : null].filter(Boolean).join(' · ')}
          </p>
        </div>
      </button>
      <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
        <a
          href={`https://www.ianseo.net/Details.php?toId=${id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-6 h-6 rounded flex items-center justify-center hover:text-[var(--accent-blue)] cursor-pointer text-[var(--text-muted)]"
        >
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
}
