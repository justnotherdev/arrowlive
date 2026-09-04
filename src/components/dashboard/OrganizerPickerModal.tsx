'use client';

import { useState, useEffect } from 'react';
import { X, Search, Star, Check } from 'lucide-react';

interface Organizer {
  name: string;
  country: string | null;
}

interface Props {
  onSave: (organizers: Organizer[]) => void;
  onClose: () => void;
}

export function OrganizerPickerModal({ onSave, onClose }: Props) {
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'}/api/v1/tournaments`
        );
        const data = await res.json();
        const orgs: Organizer[] = Array.from(
          new Map(
            (data.tournaments ?? [])
              .filter((t: { organizer: string | null }) => t.organizer)
              .map((t: { organizer: string; country: string | null }) => [
                t.organizer,
                { name: t.organizer, country: t.country },
              ])
          ).values()
        ) as Organizer[];
        setOrganizers(orgs.sort((a, b) => a.name.localeCompare(b.name)));
      } catch {
        setOrganizers([]);
      } finally {
        setLoading(false);
      }
    }
    load();

    async function loadSelected() {
      try {
        const saved = localStorage.getItem('arrowlive-favorite-organizers');
        if (!saved) return;
        const names: string[] = JSON.parse(saved).map((o: Organizer) => o.name);
        setSelected(new Set(names));
      } catch {}
    }

    void loadSelected();
  }, []);

  function toggle(name: string) {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }

  function handleSave() {
    const picks = organizers.filter(o => selected.has(o.name));
    localStorage.setItem('arrowlive-favorite-organizers', JSON.stringify(picks));
    onSave(picks);
    onClose();
  }

  const filtered = organizers.filter(o =>
    o.name.toLowerCase().includes(search.toLowerCase()) ||
    (o.country ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl shadow-2xl flex flex-col max-h-[70vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)] shrink-0">
          <div>
            <h2 className="text-[14px] font-semibold text-[var(--text-primary)]">Follow Organizers</h2>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Select organizers to keep an eye on</p>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[var(--bg-hover)] transition-colors cursor-pointer">
            <X size={14} className="text-[var(--text-secondary)]" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-[var(--border)] shrink-0">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border)]">
            <Search size={13} className="text-[var(--text-muted)] shrink-0" />
            <input
              autoFocus
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search organizers..."
              className="flex-1 bg-transparent text-[12px] text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
          {loading ? (
            <div className="flex items-center justify-center py-8 text-[12px] text-[var(--text-muted)]">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-[12px] text-[var(--text-muted)]">No results</div>
          ) : (
            filtered.map(o => (
              <button
                key={o.name}
                onClick={() => toggle(o.name)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--bg-hover)] transition-colors cursor-pointer text-left"
              >
                <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                  selected.has(o.name)
                    ? 'bg-[var(--accent-navy)] border-[var(--accent-navy)]'
                    : 'border-[var(--border)]'
                }`}>
                  {selected.has(o.name) && <Check size={11} className="text-white" strokeWidth={3} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] text-[var(--text-primary)] truncate">{o.name}</p>
                  {o.country && <p className="text-[10px] text-[var(--text-muted)]">{o.country}</p>}
                </div>
              </button>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border)] shrink-0">
          <span className="text-[11px] text-[var(--text-muted)]">
            {selected.size > 0 ? `${selected.size} selected` : 'None selected'}
          </span>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--accent-navy)] text-white text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Star size={12} />
            Save favorites
          </button>
        </div>
      </div>
    </div>
  );
}
