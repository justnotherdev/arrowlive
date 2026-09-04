'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Calendar, ChevronRight, Clock, Trash2 } from 'lucide-react';

export interface RecentTournament {
  id: string;
  name: string;
  location: string | null;
  date: { start: string | null; end: string | null } | null;
  visitedAt: string;
}

function getStatus(date: RecentTournament['date']): 'live' | 'upcoming' | 'completed' | null {
  if (!date?.start) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (today < date.start) return 'upcoming';
  if (date.end && today > date.end) return 'completed';
  return 'live';
}

function formatDate(date: RecentTournament['date']): string | null {
  if (!date?.start) return null;
  const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  if (!date.end || date.end === date.start) return fmt(date.start);
  return `${fmt(date.start)} – ${fmt(date.end)}`;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function RecentTournaments() {
  const [items, setItems] = useState<RecentTournament[]>([]);

  useEffect(() => {
    async function loadRecent() {
      try {
        const stored = localStorage.getItem('arrowlive-recent');
        if (stored) setItems(JSON.parse(stored));
      } catch {}
    }

    void loadRecent();
  }, []);

  function remove(id: string) {
    const next = items.filter(t => t.id !== id);
    setItems(next);
    localStorage.setItem('arrowlive-recent', JSON.stringify(next));
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-12 h-12 rounded-xl bg-[var(--bg-hover)] flex items-center justify-center mb-3">
          <Clock size={20} className="text-[var(--text-muted)]" />
        </div>
        <p className="text-[13px] text-[var(--text-secondary)]">No recent tournaments</p>
        <p className="text-[12px] text-[var(--text-muted)] mt-1">Enter a tournament ID above to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {items.map(t => {
        const status = getStatus(t.date);
        const dateStr = formatDate(t.date);
        return (
          <div key={t.id} className="group flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-[var(--bg-hover)] transition-colors">
            <Link href={`/tournaments/${t.id}`} className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[var(--bg-hover)] group-hover:bg-[var(--border)] border border-[var(--border)] flex items-center justify-center shrink-0 transition-colors">
                <span className="text-[11px] font-black italic text-[var(--accent-red)]">
                  {t.name.split(' ').filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('') || 'T'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">{t.name}</span>
                  {status && (
                    <span className={`shrink-0 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      status === 'live' ? 'bg-emerald-500/15 text-emerald-400' :
                      status === 'upcoming' ? 'bg-blue-500/15 text-blue-400' :
                      'bg-[var(--bg-hover)] text-[var(--text-muted)]'
                    }`}>
                      {status === 'live' ? '● In Progress' : status === 'upcoming' ? 'Upcoming' : 'Completed'}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  {t.location && (
                    <span className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <MapPin size={10} />{t.location}
                    </span>
                  )}
                  {dateStr && (
                    <span className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                      <Calendar size={10} />{dateStr}
                    </span>
                  )}
                  <span className="text-[11px] text-[var(--text-muted)] ml-auto">Visited {timeAgo(t.visitedAt)}</span>
                </div>
              </div>
            </Link>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => remove(t.id)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent-navy)] hover:bg-[var(--accent-navy-dim)] opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
              >
                <Trash2 size={12} />
              </button>
              <ChevronRight size={14} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function saveRecentTournament(t: Omit<RecentTournament, 'visitedAt'>) {
  try {
    const stored = localStorage.getItem('arrowlive-recent');
    const existing: RecentTournament[] = stored ? JSON.parse(stored) : [];
    const filtered = existing.filter(e => e.id !== t.id);
    const next = [{ ...t, visitedAt: new Date().toISOString() }, ...filtered].slice(0, 10);
    localStorage.setItem('arrowlive-recent', JSON.stringify(next));
  } catch {}
}
