'use client';

import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import { isFavorite, toggleFavorite } from '@/components/dashboard/FavoriteTournaments';
import type { Tournament } from '@/core/types';

export function FavoriteButton({ tournament }: { tournament: Tournament }) {
  const [fav, setFav] = useState(false);

  useEffect(() => {
    async function syncFavorite() {
      setFav(isFavorite(tournament.id));
    }

    void syncFavorite();
  }, [tournament.id]);

  function toggle() {
    const next = toggleFavorite({
      id: tournament.id,
      name: tournament.name ?? tournament.id,
      location: tournament.location,
      country: null,
    });
    setFav(next);
  }

  return (
    <button
      onClick={toggle}
      title={fav ? 'Remove from favorites' : 'Add to favorites'}
      className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
        fav
          ? 'border-[var(--accent-navy)] text-[var(--accent-navy)] bg-[var(--accent-navy-dim)]'
          : 'border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent-navy)] hover:text-[var(--accent-navy)]'
      }`}
    >
      <Star size={13} fill={fav ? 'currentColor' : 'none'} />
    </button>
  );
}
