'use client';

import { useState, useEffect, useMemo } from 'react';
import { X, Search, Plus, ChevronDown, Check } from 'lucide-react';
import { TournamentEmblem } from '@/components/shared/TournamentEmblem';
import type { FavoriteTournament } from './FavoriteTournaments';

interface TournamentListEntry {
  id: string;
  name: string;
  organizer: string | null;
  country: string | null;
  date: string | null;
  year: number;
}

interface Props {
  onAdd: (t: FavoriteTournament) => void;
  onClose: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 6 }, (_, i) => CURRENT_YEAR - i);

const MONTHS: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

function parseDisplayDate(date: string | null, year: number): { start: string | null; end: string | null } | null {
  if (!date) return null;
  // "2-7 Sep" or "15 Aug" or "2-7 Sep 2026"
  const m = date.match(/^(\d+)(?:-(\d+))?\s+([A-Za-z]+)(?:\s+(\d{4}))?$/);
  if (!m) return null;
  const [, d1, d2, mon, yr] = m;
  const mo = MONTHS[mon.toLowerCase().slice(0, 3)];
  if (!mo) return null;
  const y = yr ?? String(year);
  return {
    start: `${y}-${mo}-${d1.padStart(2, '0')}`,
    end: `${y}-${mo}-${(d2 ?? d1).padStart(2, '0')}`,
  };
}

export function FindTournamentModal({ onAdd, onClose }: Props) {
  const [list, setList] = useState<TournamentListEntry[]>([]);
  const [search, setSearch] = useState('');
  const [year, setYear] = useState(CURRENT_YEAR);
  const [country, setCountry] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadTournaments() {
      setLoading(true);
      setList([]);
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'}/api/v1/tournaments/browse?year=${year}`);
        const data = await res.json();
        if (!cancelled) setList(data.tournaments ?? []);
      } catch {
        if (!cancelled) setList([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadTournaments();
    return () => { cancelled = true; };
  }, [year]);

  const countries = useMemo(() =>
    Array.from(new Set(list.map(t => t.country).filter(Boolean))).sort() as string[],
    [list]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter(t => {
      if (country && t.country !== country) return false;
      if (!q) return true;
      // If purely numeric treat as ID match
      if (/^\d+$/.test(q)) return t.id.includes(q);
      return t.name.toLowerCase().includes(q) ||
        (t.organizer ?? '').toLowerCase().includes(q) ||
        (t.country ?? '').toLowerCase().includes(q);
    });
  }, [list, search, country]);

  function toggle(id: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleAdd() {
    const picks = filtered.filter(t => selected.has(t.id));
    picks.forEach(t => {
      const parsed = parseDisplayDate(t.date, year);
      onAdd({ id: t.id, name: t.name, location: null, country: t.country, date: parsed });
    });
    setSelected(new Set());
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center md:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Sheet: full-height on mobile, dialog on desktop */}
      <div
        className="relative w-full md:max-w-lg bg-[var(--bg-secondary)] md:border border-[var(--border)] md:rounded-2xl md:shadow-2xl flex flex-col rounded-t-2xl"
        style={{
          height: 'calc(100dvh - 3rem)',
          maxHeight: '100%',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {/* Drag handle — mobile only */}
        <div className="flex md:hidden justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-9 h-1 rounded-full bg-[var(--border)]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)] shrink-0">
          <div>
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Find Tournaments</h2>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Search by name or ID, filter by year and country</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center bg-[var(--bg-hover)] border border-[var(--border)] cursor-pointer">
            <X size={12} className="text-[var(--text-secondary)]" />
          </button>
        </div>

        {/* Search + filters row */}
        <div className="px-4 py-3 border-b border-[var(--border)] shrink-0 flex flex-col gap-2">
          <div className="flex gap-2">
            {/* Search */}
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] focus-within:border-[var(--text-muted)] transition-colors">
              <Search size={13} className="text-[var(--text-muted)] shrink-0" />
              <input
                autoFocus
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Name or tournament ID..."
                className="flex-1 bg-transparent text-[16px] md:text-[12px] text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
              />
            </div>
          </div>
          <div className="flex gap-2">
            {/* Year */}
            <div className="relative flex items-center px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] shrink-0">
              <select
                value={year}
                onChange={e => { setYear(Number(e.target.value)); setCountry(''); }}
                className="bg-transparent text-[12px] text-[var(--text-primary)] outline-none cursor-pointer appearance-none pr-4"
              >
                {YEARS.map(y => <option key={y} value={y} style={{ background: 'var(--bg-secondary)' }}>{y}</option>)}
              </select>
              <ChevronDown size={11} className="text-[var(--text-muted)] absolute right-2 pointer-events-none" />
            </div>

            {/* Country */}
            <div className="relative flex-1 flex items-center px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] min-w-0">
              <select
                value={country}
                onChange={e => setCountry(e.target.value)}
                className="bg-transparent text-[12px] text-[var(--text-primary)] outline-none cursor-pointer appearance-none pr-4 w-full truncate"
              >
                <option value="" style={{ background: 'var(--bg-secondary)' }}>All countries</option>
                {countries.map(c => <option key={c} value={c} style={{ background: 'var(--bg-secondary)' }}>{c}</option>)}
              </select>
              <ChevronDown size={11} className="text-[var(--text-muted)] absolute right-2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Count */}
        <div className="px-5 py-1.5 shrink-0">
          <span className="text-[10px] text-[var(--text-muted)]">
            {loading ? <span className="skeleton h-2.5 w-20 rounded inline-block" /> : `${filtered.length.toLocaleString()} tournaments${selected.size > 0 ? ` · ${selected.size} selected` : ''}`}
          </span>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {loading ? (
            <div className="flex flex-col gap-1 px-1 pt-1">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2">
                  <div className="skeleton w-7 h-7 rounded-md shrink-0" />
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="skeleton h-3 rounded" style={{ width: `${55 + (i * 17) % 35}%` }} />
                    <div className="skeleton h-2.5 w-24 rounded" />
                  </div>
                  <div className="skeleton w-5 h-5 rounded-md shrink-0" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center py-10 text-[12px] text-[var(--text-muted)]">No results</div>
          ) : (
            <>
              {filtered.slice(0, 150).map(t => {
                const isSelected = selected.has(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => toggle(t.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors cursor-pointer text-left ${
                      isSelected ? 'bg-[var(--accent-navy-dim)]' : 'hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-md bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
                      <TournamentEmblem id={t.id} name={t.name} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-[var(--text-primary)] truncate">{t.name}</p>
                      <p className="text-[10px] text-[var(--text-muted)]">{[t.country, t.date].filter(Boolean).join(' · ')}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'bg-[var(--accent-navy)] border-[var(--accent-navy)]' : 'border-[var(--border)]'
                    }`}>
                      {isSelected && <Check size={11} className="text-white" strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
              {filtered.length > 150 && (
                <p className="text-center text-[11px] text-[var(--text-muted)] py-2">
                  Showing 150 of {filtered.length.toLocaleString()} — refine your search
                </p>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[var(--border)] shrink-0">
          {/* Mobile: full-width button */}
          <button
            onClick={handleAdd}
            disabled={selected.size === 0}
            className="md:hidden w-full flex items-center justify-center gap-2 h-12 rounded-xl text-[14px] font-bold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-default bg-[var(--accent-navy)] text-white"
          >
            <Plus size={15} />
            {selected.size > 0 ? `Add ${selected.size} to favorites` : 'Add to favorites'}
          </button>
          {/* Desktop: compact row */}
          <div className="hidden md:flex items-center justify-between">
            <span className="text-[11px] text-[var(--text-muted)]">
              {selected.size === 0 ? 'Select tournaments to add' : `${selected.size} selected`}
            </span>
            <button
              onClick={handleAdd}
              disabled={selected.size === 0}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[12px] font-semibold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-default bg-[var(--accent-navy)] text-white hover:opacity-90"
            >
              <Plus size={13} />
              Add {selected.size > 0 ? selected.size : ''} to favorites
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
