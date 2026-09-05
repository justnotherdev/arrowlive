'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, Star, Plus, Trash2, X } from 'lucide-react';
import { TournamentEmblem } from '@/components/shared/TournamentEmblem';
import { FindTournamentModal } from '@/components/dashboard/FindTournamentModal';
import { useSelectedTournament } from '@/components/dashboard/SelectedTournamentContext';
import {
  getFavorites,
  saveFavorites,
  type FavoriteTournament,
} from '@/components/dashboard/FavoriteTournaments';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

function formatDateRange(date: FavoriteTournament['date']): string | null {
  if (!date?.start) return null;
  const parseLocal = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const s = parseLocal(date.start);
  const e = date.end ? parseLocal(date.end) : null;
  if (!e || date.start === date.end) return fmt(s);
  return `${fmt(s)}–${fmt(e)}`;
}

export function MobileCompactTournamentSelector() {
  const { selectedId, setSelectedId } = useSelectedTournament();
  const [favorites, setFavorites] = useState<FavoriteTournament[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showFind, setShowFind] = useState(false);
  const [fetchedTournament, setFetchedTournament] = useState<{ id: string; name: string | null } | null>(null);

  const selected = selectedId ? favorites.find(f => f.id === selectedId) ?? null : null;

  useEffect(() => {
    async function loadFavorites() {
      setFavorites(getFavorites());
    }

    void loadFavorites();
  }, []);

  useEffect(() => {
    if (!selectedId || selected) return;

    let cancelled = false;
    fetch(`${API}/api/v1/tournaments/${selectedId}`)
      .then(r => r.json())
      .then(d => {
        if (!cancelled) setFetchedTournament({ id: selectedId, name: d.name ?? null });
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [selectedId, selected]);

  function pick(f: FavoriteTournament) {
    setSelectedId(f.id);
    setSheetOpen(false);
  }

  function handleAdd(t: FavoriteTournament) {
    const next = [...favorites.filter(f => f.id !== t.id), t];
    saveFavorites(next);
    setFavorites(next);
    pick(t);
  }

  function removeFav(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    const next = favorites.filter(f => f.id !== id);
    saveFavorites(next);
    setFavorites(next);
  }

  const displayName = selected?.name ?? (fetchedTournament?.id === selectedId ? fetchedTournament.name : null);
  const displayCountry = selected?.country ?? null;
  const displayDate = selected ? formatDateRange(selected.date) : null;

  return (
    <>
      {/* Compact card */}
      <button
        onClick={() => setSheetOpen(true)}
        className="w-full flex items-center gap-3 px-4 py-2.5 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl cursor-pointer active:bg-[var(--bg-hover)] transition-colors"
      >
        {selectedId ? (
          <div className="w-10 h-10 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
            <TournamentEmblem id={selectedId} name={displayName ?? ''} />
          </div>
        ) : (
          <div className="w-10 h-10 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
            <Star size={16} className="text-[var(--text-muted)]" />
          </div>
        )}
        <div className="flex-1 min-w-0 text-left">
          {displayName ? (
            <>
              <p className="text-[13.5px] font-bold text-[var(--text-primary)] leading-snug line-clamp-2 tracking-tight">{displayName}</p>
              {(displayCountry || displayDate) && (
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                  {[displayCountry, displayDate].filter(Boolean).join(' · ')}
                </p>
              )}
            </>
          ) : (
            <p className="text-[13px] text-[var(--text-muted)]">Select a tournament</p>
          )}
        </div>
        <ChevronDown size={16} className="text-[var(--text-muted)] shrink-0" />
      </button>

      {/* Bottom sheet overlay */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSheetOpen(false)} />
          <div className="relative bg-[var(--bg-secondary)] border-t border-[var(--border)] rounded-t-2xl flex flex-col max-h-[75vh]" style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}>
            {/* Drag handle */}
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <div className="w-9 h-1 rounded-full bg-[var(--border)]" />
            </div>
            {/* Sheet header */}
            <div className="flex items-center justify-between px-5 py-3.5 shrink-0 border-b border-[var(--border)]">
              <span className="text-[14px] font-bold text-[var(--text-primary)]">Tournaments</span>
              <button onClick={() => setSheetOpen(false)} className="w-7 h-7 rounded-lg flex items-center justify-center bg-[var(--bg-hover)] border border-[var(--border)] cursor-pointer">
                <X size={12} className="text-[var(--text-secondary)]" />
              </button>
            </div>

            {/* Favorites list */}
            <div className="flex-1 overflow-y-auto px-3 py-2">
              {favorites.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                  <Star size={24} className="text-[var(--text-muted)]" />
                  <p className="text-[13px] text-[var(--text-secondary)]">No favorites yet</p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  {[...favorites].sort((a, b) => (b.date?.start ?? '').localeCompare(a.date?.start ?? '')).map(f => {
                    const dateStr = formatDateRange(f.date);
                    const isActive = selectedId === f.id;
                    return (
                      <div
                        key={f.id}
                        onClick={() => pick(f)}
                        className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-colors ${isActive ? 'bg-[var(--accent-navy-dim)] border border-[var(--accent-navy)]/30' : 'hover:bg-[var(--bg-hover)] active:bg-[var(--bg-hover)]'}`}
                      >
                        <div className="w-10 h-10 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
                          <TournamentEmblem id={f.id} name={f.name} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-[var(--text-primary)] leading-snug">{f.name}</p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                            {[f.country, dateStr].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                        <button
                          onClick={(e) => removeFav(f.id, e)}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent-red)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Find tournaments button */}
            <div className="px-4 py-3 shrink-0 border-t border-[var(--border)]">
              <button
                onClick={() => { setSheetOpen(false); setShowFind(true); }}
                className="w-full flex items-center justify-center gap-2 h-12 rounded-xl bg-[var(--accent-navy)] text-white text-[14px] font-bold cursor-pointer active:opacity-90 transition-opacity tracking-tight"
              >
                <Plus size={15} /> Find tournaments
              </button>
            </div>
          </div>
        </div>
      )}

      {showFind && (
        <FindTournamentModal onAdd={handleAdd} onClose={() => setShowFind(false)} />
      )}
    </>
  );
}
