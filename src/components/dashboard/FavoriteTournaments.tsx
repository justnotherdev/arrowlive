'use client';

import { useState, useEffect } from 'react';
import { Plus, Star, Trash2, Search, ExternalLink } from 'lucide-react';
import { TournamentEmblem } from '@/components/shared/TournamentEmblem';
import { FindTournamentModal } from './FindTournamentModal';
import { useSelectedTournament } from './SelectedTournamentContext';

export interface FavoriteTournament {
  id: string;
  name: string;
  location: string | null;
  country: string | null;
  date?: { start: string | null; end: string | null } | null;
}

export function getFavorites(): FavoriteTournament[] {
  try {
    const s = localStorage.getItem('arrowlive-favorite-tournaments');
    return s ? JSON.parse(s) : [];
  } catch { return []; }
}

export function saveFavorites(favs: FavoriteTournament[]) {
  localStorage.setItem('arrowlive-favorite-tournaments', JSON.stringify(favs));
}

export function toggleFavorite(t: FavoriteTournament): boolean {
  const favs = getFavorites();
  const exists = favs.some(f => f.id === t.id);
  if (exists) saveFavorites(favs.filter(f => f.id !== t.id));
  else saveFavorites([...favs, t]);
  return !exists;
}

export function isFavorite(id: string): boolean {
  return getFavorites().some(f => f.id === id);
}

export function FavoriteTournaments() {
  const [favorites, setFavorites] = useState<FavoriteTournament[]>([]);
  const [showModal, setShowModal] = useState(false);
  const { selectedId, setSelectedId } = useSelectedTournament();

  useEffect(() => {
    async function loadFavorites() {
      setFavorites(getFavorites());
    }

    void loadFavorites();
  }, []);

  function remove(id: string) {
    const next = favorites.filter(f => f.id !== id);
    saveFavorites(next);
    setFavorites(next);
  }

  function handleAdd(t: FavoriteTournament) {
    const next = [...favorites.filter(f => f.id !== t.id), t];
    saveFavorites(next);
    setFavorites(next);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 pt-4 pb-3 shrink-0">
        <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          Favorite Tournaments
        </span>
        <button
          onClick={() => setShowModal(true)}
          className="w-6 h-6 rounded-md flex items-center justify-center bg-[var(--bg-hover)] hover:bg-[var(--border)] transition-colors cursor-pointer"
        >
          <Search size={12} className="text-[var(--text-secondary)]" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {favorites.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-hover)] flex items-center justify-center">
              <Star size={16} className="text-[var(--text-muted)]" />
            </div>
            <div>
              <p className="text-[12px] text-[var(--text-secondary)]">No favorites yet</p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Save tournaments you follow</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-navy-dim)] text-[var(--accent-navy)] text-[12px] font-medium hover:bg-[var(--accent-navy)] hover:text-white transition-colors cursor-pointer"
            >
              <Plus size={12} /> Find tournaments
            </button>
          </div>
        ) : (
          <div className="space-y-0.5">
            {[...favorites].sort((a, b) => {
              const da = a.date?.start ?? '';
              const db = b.date?.start ?? '';
              return db.localeCompare(da);
            }).map(f => {
              const dateStr = f.date?.start
                ? (() => {
                    const parseLocal = (iso: string) => {
                      const [y, m, d] = iso.split('-').map(Number);
                      return new Date(y, m - 1, d);
                    };
                    const s = parseLocal(f.date.start);
                    const e = f.date.end ? parseLocal(f.date.end) : null;
                    const fmt = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                    if (!e || f.date!.start === f.date!.end) return fmt(s);
                    return `${fmt(s)}–${fmt(e)}`;
                  })()
                : null;
              return (
              <div key={f.id} className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                selectedId === f.id ? 'bg-[var(--accent-navy-dim)] border border-[var(--accent-navy)]/30' : 'hover:bg-[var(--bg-hover)]'
              }`}>
                <button onClick={() => setSelectedId(f.id)} className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer text-left">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
                    <TournamentEmblem id={f.id} name={f.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-[var(--text-primary)] leading-snug">{f.name}</p>
                    <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                      {[f.location ?? f.country, dateStr].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                </button>
                <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
                  <a
                    href={`https://www.ianseo.net/Details.php?toId=${f.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="w-6 h-6 rounded flex items-center justify-center hover:text-[var(--accent-blue)] cursor-pointer text-[var(--text-muted)]"
                  >
                    <ExternalLink size={14} />
                  </a>
                  <button
                    onClick={() => remove(f.id)}
                    className="w-6 h-6 rounded flex items-center justify-center hover:text-[var(--accent-red)] cursor-pointer text-[var(--text-muted)]"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <FindTournamentModal onAdd={handleAdd} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
