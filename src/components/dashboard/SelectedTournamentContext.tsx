'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

export interface TournamentEvent {
  code: string;
  name: string;
  discipline: string | null;
  isTeam: boolean;
  availableResults: string[];
}

interface SelectedTournamentContextValue {
  selectedId: string | null;
  setSelectedId: (id: string) => void;
  selectedCode: string;
  setSelectedCode: (code: string) => void;
  allEvents: TournamentEvent[];
  setAllEvents: (events: TournamentEvent[]) => void;
  eventsLoaded: boolean;
  setEventsLoaded: (loaded: boolean) => void;
}

const Ctx = createContext<SelectedTournamentContextValue>({
  selectedId: null,
  setSelectedId: () => {},
  selectedCode: '',
  setSelectedCode: () => {},
  allEvents: [],
  setAllEvents: () => {},
  eventsLoaded: false,
  setEventsLoaded: () => {},
});

export function useSelectedTournament() {
  return useContext(Ctx);
}

const STORAGE_KEY = 'arrowlive-selected-tournament';

export function SelectedTournamentProvider({ defaultId, children }: { defaultId: string | null; children: ReactNode }) {
  const [selectedId, _setSelectedId] = useState<string | null>(null);
  const [selectedCode, setSelectedCode] = useState('');
  const [allEvents, setAllEvents] = useState<TournamentEvent[]>([]);
  const [eventsLoaded, setEventsLoaded] = useState(false);

  // Hydrate from localStorage after mount — must not run on server
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) { _setSelectedId(saved); return; }
    if (defaultId) _setSelectedId(defaultId);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (defaultId && !selectedId) _setSelectedId(defaultId);
  }, [defaultId]); // eslint-disable-line react-hooks/exhaustive-deps

  function setSelectedId(id: string) {
    _setSelectedId(id);
    localStorage.setItem(STORAGE_KEY, id);
  }

  // Reset code + events when tournament changes
  useEffect(() => {
    setSelectedCode('');
    setAllEvents([]);
    setEventsLoaded(false);
  }, [selectedId]);

  return (
    <Ctx.Provider value={{ selectedId, setSelectedId, selectedCode, setSelectedCode, allEvents, setAllEvents, eventsLoaded, setEventsLoaded }}>
      {children}
    </Ctx.Provider>
  );
}
