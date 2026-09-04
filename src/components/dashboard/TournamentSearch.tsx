'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight } from 'lucide-react';

export function TournamentSearch() {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = value.trim();
    if (!id) return;
    if (!/^\d{1,10}$/.test(id)) {
      setError('Tournament IDs are numeric — e.g. 27928');
      return;
    }
    setError('');
    router.push(`/tournaments/${id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-lg">
      <div className={`flex items-center gap-2 px-4 py-3 rounded-xl bg-[var(--bg-card)] border transition-colors ${
        error ? 'border-[var(--accent-red)]' : 'border-[var(--border)] focus-within:border-[var(--text-muted)]'
      }`}>
        <Search size={16} className="text-[var(--text-muted)] shrink-0" />
        <input
          type="text"
          value={value}
          onChange={e => { setValue(e.target.value); setError(''); }}
          placeholder="Enter IANSEO tournament ID — e.g. 27928"
          className="flex-1 bg-transparent text-[13px] text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none"
          autoFocus
        />
        <button
          type="submit"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-navy)] text-white text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          Go <ArrowRight size={13} />
        </button>
      </div>
      {error && <p className="text-[11px] text-[var(--accent-red)] mt-1.5 pl-1">{error}</p>}
    </form>
  );
}
