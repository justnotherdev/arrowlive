'use client';

import { useState, useEffect } from 'react';
import { Plus, Star } from 'lucide-react';
import { OrganizerPickerModal } from './OrganizerPickerModal';

interface Organizer {
  name: string;
  country: string | null;
}

export function FavoriteOrganizers() {
  const [favorites, setFavorites] = useState<Organizer[]>([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    async function loadFavorites() {
      try {
        const saved = localStorage.getItem('arrowlive-favorite-organizers');
        if (saved) setFavorites(JSON.parse(saved));
      } catch {}
    }

    void loadFavorites();
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 pt-4 pb-3 shrink-0">
        <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
          Favorite Organizers
        </span>
        <button
          onClick={() => setShowModal(true)}
          className="w-6 h-6 rounded-md flex items-center justify-center bg-[var(--bg-hover)] hover:bg-[var(--border)] transition-colors cursor-pointer"
        >
          <Plus size={13} className="text-[var(--text-secondary)]" />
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
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Track organizers you follow</p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-navy-dim)] text-[var(--accent-navy)] text-[12px] font-medium hover:bg-[var(--accent-navy)] hover:text-white transition-colors cursor-pointer"
            >
              <Plus size={12} />
              Add organizers
            </button>
          </div>
        ) : (
          <div className="space-y-0.5">
            {favorites.map(o => (
              <div key={o.name} className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-[var(--bg-hover)] transition-colors">
                <Star size={12} className="text-[var(--accent-navy)] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[12px] text-[var(--text-primary)] truncate">{o.name}</p>
                  {o.country && <p className="text-[10px] text-[var(--text-muted)]">{o.country}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <OrganizerPickerModal
          onSave={setFavorites}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
