'use client';

import { useState, useEffect } from 'react';
import { useSelectedTournament } from './SelectedTournamentContext';
import { MapPin, Building2, Calendar } from 'lucide-react';
import type { Tournament } from '@/core/types';
import Image from 'next/image';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

function Skeleton() {
  return (
    <div className="px-4 py-3 flex gap-3">
      <div className="skeleton w-[50px] h-[50px] rounded-xl shrink-0" />
      <div className="flex-1 flex flex-col gap-2 pt-1">
        <div className="skeleton h-3.5 w-48 rounded" />
        <div className="skeleton h-2.5 w-32 rounded" />
        <div className="skeleton h-2.5 w-40 rounded" />
      </div>
    </div>
  );
}

export function TournamentInfo() {
  const { selectedId } = useSelectedTournament();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadTournament() {
      if (!selectedId) {
        setTournament(null);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(`${API}/api/v1/tournaments/${selectedId}`);
        const data = await res.json();
        if (!cancelled) setTournament(data);
      } catch {
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadTournament();
    return () => { cancelled = true; };
  }, [selectedId]);

  if (!selectedId) return (
    <div className="flex items-center justify-center h-full text-[12px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  if (loading || !tournament) return <Skeleton />;

  const initials = (tournament.name ?? 'T')
    .split(' ')
    .filter((w: string) => /^[A-Za-zÁÉÍÓÚÑ]/.test(w))
    .slice(0, 2)
    .map((w: string) => w[0].toUpperCase())
    .join('');

  const dateStr = (() => {
    const s = tournament.date?.start;
    const e = tournament.date?.end;
    if (!s) return null;
    const parseLocal = (iso: string) => {
      const [y, m, d] = iso.split('-').map(Number);
      return new Date(y, m - 1, d);
    };
    const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    const sd = parseLocal(s), ed = e ? parseLocal(e) : null;
    if (!ed || s === e) return fmt(sd);
    if (sd.getMonth() === ed.getMonth() && sd.getFullYear() === ed.getFullYear())
      return `${sd.getDate()}–${ed.getDate()} ${ed.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}`;
    return `${fmt(sd)} – ${fmt(ed)}`;
  })();

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 flex flex-col gap-3">
        <div className="flex items-start gap-3 w-full">
          <div className="w-[50px] h-[50px] rounded-xl bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
            {tournament.emblemUrl ? (
              <Image src={tournament.emblemUrl} alt={tournament.name ?? ''} width={50} height={50} className="object-contain w-full h-full" unoptimized />
            ) : (
              <span className="text-[15px] font-black italic text-[var(--accent-navy)]">{initials}</span>
            )}
          </div>
          <p className="flex-1 min-w-0 text-[13px] font-semibold text-[var(--text-primary)] leading-snug">{tournament.name}</p>
        </div>
        <div className="flex flex-col gap-1 w-full">
          {tournament.location && (
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
              <MapPin size={10} className="shrink-0" />{tournament.location}
            </span>
          )}
          {tournament.organizer && (
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Building2 size={10} className="shrink-0" />{tournament.organizer}
            </span>
          )}
          {dateStr && (
            <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <Calendar size={10} className="shrink-0" />{dateStr}
            </span>
          )}
          {tournament.source?.url && (
            <a
              href={tournament.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="self-end mt-1 px-1 rounded-xl bg-[var(--bg-hover)] border border-[var(--border)] shadow-md hover:shadow-lg hover:border-[var(--accent-navy)] transition-all opacity-80 hover:opacity-100"
            >
              <Image src="/ianseo-logo.png" alt="ianseo.net" width={81} height={32} className="h-8 w-auto ianseo-logo" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
