'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSelectedTournament, type TournamentEvent } from '@/components/dashboard/SelectedTournamentContext';
import { ArrowTarget } from '@/components/shared/ArrowTarget';
import type { AthleteArrows, QualificationArrowsResponse, QualificationLiveStatus } from '@/types/api';

interface QualResult {
  rank: number;
  athlete: { displayName: string };
  club: { code: string | null; name: string | null };
  scores: {
    total: number;
    tens: number | null;
    xs: number | null;
    distances: { label: string; score: number }[];
    arrowAvg: number | null;
    distanceAvgs: number[] | null;
  };
  qualificationStatus: 'qualified' | 'not-qualified' | null;
  arrowsShot: number;
}

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

function rankColor(rank: number) {
  if (rank === 1) return 'text-[var(--accent-gold)]';
  if (rank <= 3) return 'text-[var(--accent-navy)]';
  return 'text-[var(--text-muted)]';
}

// API format: "LASTNAME1 LASTNAME2 Firstname1 Firstname2"
// ALL_CAPS tokens = surnames (bold), mixed-case tokens = first names
function splitName(name: string): [string, string] {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length <= 1) return [name, ''];
  const surnames = parts.filter(p => p === p.toUpperCase() && /[A-Z]/.test(p));
  const firstnames = parts.filter(p => p !== p.toUpperCase() || !/[A-Z]/.test(p));
  if (surnames.length > 0) return [firstnames.join(' '), surnames.join(' ')];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}

function toTitle(s: string): string {
  return s.replace(/\S+/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

// ---- Athlete detail view ----

interface AthleteDetailProps {
  athlete: AthleteArrows;
  result: QualResult | undefined;
  discipline: string | null;
  onBack: () => void;
}

function AthleteDetail({ athlete, result, discipline, onBack }: AthleteDetailProps) {
  // Prefer displayName from qual results — it has the correct SURNAME format
  const [firstname, surname] = splitName(result?.athlete.displayName ?? athlete.name);
  const distScores = result?.scores.distances ?? [];
  const arrowAvg = result?.scores.arrowAvg ?? null;
  const total = result?.scores.total;
  const tens = result?.scores.tens;
  const xs = result?.scores.xs;
  const trend = (() => {
    const d = result?.scores.distanceAvgs;
    if (d && d.length >= 2 && d[0] !== 0) return ((d[d.length - 1] - d[0]) / d[0]) * 100;
    return null;
  })();

  const targetContainerRef = useRef<HTMLDivElement>(null);
  const [targetSize, setTargetSize] = useState(240);
  useEffect(() => {
    const el = targetContainerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setTargetSize(Math.floor(Math.min(width, height) * 0.88));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 pt-3 pb-2 shrink-0">
        <button
          onClick={onBack}
          className="w-8 h-8 flex items-center justify-center text-[var(--accent-navy)] cursor-pointer active:opacity-50 transition-opacity shrink-0"
        >
          <ChevronLeft size={22} strokeWidth={2.5} />
        </button>
        <div className="flex-1 text-center">
          <p className="text-[17px] font-black text-[var(--text-primary)] leading-tight tracking-tight uppercase">
            {surname}
          </p>
          {firstname && (
            <p className="text-[12px] text-[var(--text-secondary)] leading-snug">{toTitle(firstname)}</p>
          )}
        </div>
        <div className="w-8 shrink-0" />
      </div>

      {/* Score + discipline */}
      <div className="text-center pb-1">
        {discipline && (
          <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">{discipline}</p>
        )}
        {total != null && (
          <p className="text-[28px] font-black tabular-nums text-[var(--accent-navy)] leading-none mt-0.5">{total}</p>
        )}
      </div>

      {/* Arrow target — flex-1, fills all space between score and grid */}
      <div ref={targetContainerRef} className="flex-1 flex items-center justify-center w-full min-h-0 overflow-hidden">
        <ArrowTarget
          distances={athlete.distances}
          discipline={discipline ?? 'recurve'}
          size={targetSize}
          showScores={false}
        />
      </div>

      {/* Metric grid — pinned to bottom */}
      {(distScores.length > 0 || arrowAvg != null || tens != null || trend != null) && (() => {
        const cells: { label: string; value: React.ReactNode }[] = [
          ...distScores.map((d, i) => ({
            label: d.label !== `dist-${i + 1}` ? d.label : `D${i + 1}`,
            value: <p className="text-[17px] font-black tabular-nums text-[var(--text-primary)] mt-0.5 leading-none">{d.score}</p>,
          })),
          ...(arrowAvg != null ? [{
            label: 'Average',
            value: <p className="text-[17px] font-black tabular-nums text-[var(--accent-blue)] mt-0.5 leading-none">{arrowAvg.toFixed(1)}<span className="text-[9px] font-medium text-[var(--text-muted)]">/arr</span></p>,
          }] : []),
          ...(tens != null || xs != null ? [{
            label: '10 / X',
            value: <p className="text-[17px] font-black tabular-nums text-[var(--text-primary)] mt-0.5 leading-none">{tens ?? '—'}<span className="text-[9px] font-medium text-[var(--text-muted)]"> / {xs ?? '—'}</span></p>,
          }] : []),
          ...(trend != null ? [{
            label: 'Trend',
            value: <p className={`text-[17px] font-black tabular-nums mt-0.5 leading-none ${trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-[var(--accent-red)]' : 'text-[var(--text-muted)]'}`}>{trend > 0 ? '+' : ''}{trend.toFixed(1)}<span className="text-[9px] font-medium text-[var(--text-muted)]">%</span></p>,
          }] : []),
        ];
        const isOdd = cells.length % 2 !== 0;
        return (
          <div className="shrink-0 px-4 pb-4 pt-2">
            <div className="grid grid-cols-2 gap-px bg-[var(--border)] rounded-xl overflow-hidden w-full">
              {cells.map((cell, i) => (
                <div key={i} className={`bg-[var(--bg-card)] px-3 py-2 ${isOdd && i === cells.length - 1 ? 'col-span-2' : ''}`}>
                  <p className="text-[9px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">{cell.label}</p>
                  {cell.value}
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ---- Main component ----

export function MobileQualification() {
  const { selectedId, selectedCode, setSelectedCode, allEvents, setAllEvents, setEventsLoaded } = useSelectedTournament();
  const [results, setResults] = useState<QualResult[]>([]);
  const [liveStatus, setLiveStatus] = useState<QualificationLiveStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDiscipline, setSelectedDiscipline] = useState<string | null>(null);
  const [arrowData, setArrowData] = useState<QualificationArrowsResponse | null>(null);
  const [detailAthlete, setDetailAthlete] = useState<AthleteArrows | null>(null);

  // Bootstrap events
  useEffect(() => {
    if (!selectedId) return;
    setResults([]);
    setError(null);
    setLoading(true);
    setArrowData(null);
    setDetailAthlete(null);

    fetch(`${API}/api/v1/tournaments/${selectedId}/events`)
      .then(r => r.json())
      .then(evData => {
        const nonTeam: TournamentEvent[] = (evData.events ?? []).filter((e: TournamentEvent) => !e.isTeam);
        setAllEvents(nonTeam);
        setEventsLoaded(true);
        const qualEvents = nonTeam.filter(e => e.availableResults.includes('qualification'));
        if (qualEvents.length > 0) {
          setSelectedCode(qualEvents[0].code);
          setSelectedDiscipline(qualEvents[0].discipline);
        } else {
          setLoading(false);
        }
      }).catch(() => { setEventsLoaded(true); setLoading(false); });
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sync discipline
  useEffect(() => {
    const ev = allEvents.find(e => e.code === selectedCode);
    if (ev) setSelectedDiscipline(ev.discipline);
  }, [selectedCode, allEvents]);

  // Fetch results + arrows
  useEffect(() => {
    if (!selectedId || !selectedCode) return;
    setLoading(true);
    setError(null);
    setArrowData(null);
    setDetailAthlete(null);

    Promise.all([
      fetch(`${API}/api/v1/tournaments/${selectedId}/events/${selectedCode}/qualification`).then(r => r.json()),
      fetch(`${API}/api/v1/tournaments/${selectedId}/events/${selectedCode}/arrows`).then(r => r.json()).catch(() => null),
    ]).then(([qualData, arrowsData]) => {
      if (qualData.error) { setError(qualData.error.message); setResults([]); setLiveStatus(null); }
      else {
        setResults(qualData.results ?? []);
        setLiveStatus(qualData.liveStatus ?? null);
      }
      if (arrowsData?.athletes?.length) setArrowData(arrowsData);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [selectedId, selectedCode]);

  const qualEvents = allEvents.filter(e => e.availableResults.includes('qualification'));

  function openDetail(displayName: string) {
    if (!arrowData) return;
    const nameParts = displayName.toLowerCase().split(' ').filter(Boolean);
    const match = arrowData.athletes.find(a => nameParts.every(p => a.name.toLowerCase().includes(p)))
      ?? arrowData.athletes.find(a => a.name.toLowerCase().includes(nameParts[nameParts.length - 1]));
    if (match) { setDetailAthlete(match); }
  }

  // Detail view — full-height replacement
  if (detailAthlete) {
    const nameParts = detailAthlete.name.toLowerCase().split(' ').filter(Boolean);
    const result = results.find(r => nameParts.every(p => r.athlete.displayName.toLowerCase().includes(p)));
    return (
      <AthleteDetail
        athlete={detailAthlete}
        result={result}
        discipline={selectedDiscipline}
        onBack={() => setDetailAthlete(null)}
      />
    );
  }

  if (!selectedId) return (
    <div className="flex items-center justify-center py-16 text-[13px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">

      {/* Event tabs */}
      {qualEvents.length > 1 && (
        <>
          <div className="flex items-center gap-3 px-4 pt-4 pb-2 shrink-0">
            <div className="flex-1 h-px bg-[var(--border)]" />
            <span className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-widest shrink-0">Category</span>
            <div className="flex-1 h-px bg-[var(--border)]" />
          </div>
          <div className="overflow-x-auto px-4 pb-3 shrink-0 scrollbar-none" style={{ scrollbarWidth: 'none' }}>
            <div className="flex gap-2 w-max">
            {qualEvents.map(e => (
              <button
                key={e.code}
                onClick={() => setSelectedCode(e.code)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors border ${
                  selectedCode === e.code
                    ? 'bg-[var(--accent-navy)] border-[var(--accent-navy)] text-white'
                    : 'bg-[var(--bg-hover)] border-[var(--border)] text-[var(--text-secondary)]'
                }`}
              >
                {e.code}
              </button>
            ))}
            </div>
          </div>
        </>
      )}

      {/* Live status banner — shown when archers are actively shooting */}
      {!loading && liveStatus && !liveStatus.finished && liveStatus.arrowsShot > 0 && (
        <div className="mx-4 mt-2 mb-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-hover)] border border-[var(--border)]">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
          <span className="text-[11px] font-bold text-red-500 uppercase tracking-wider">Live</span>
          <span className="text-[11px] text-[var(--text-muted)]">
            {liveStatus.arrowsShot} / {liveStatus.maxArrows} arrows
          </span>
          <span className="ml-auto text-[10px] text-[var(--text-muted)]">
            {Math.round((liveStatus.arrowsShot / liveStatus.maxArrows) * 100)}%
          </span>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex flex-col">
          {/* Category divider + pills */}
          <div className="flex items-center gap-3 px-4 pt-4 pb-2">
            <div className="flex-1 h-px bg-[var(--border)]" />
            <div className="skeleton h-2.5 w-16 rounded" />
            <div className="flex-1 h-px bg-[var(--border)]" />
          </div>
          <div className="px-4 pb-3">
            <div className="flex gap-2 w-max">
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-7 w-12 rounded-lg" />)}
            </div>
          </div>
          {/* Leaderboard rows */}
          <div className="px-4 flex flex-col gap-0.5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 py-3 border-b border-[var(--border-subtle)]">
                <div className="skeleton h-4 w-6 rounded shrink-0" />
                <div className="flex-1 flex flex-col gap-1.5">
                  <div className="skeleton h-3.5 rounded" style={{ width: `${50 + (i * 13) % 35}%` }} />
                  <div className="skeleton h-2.5 w-28 rounded" />
                </div>
                <div className="skeleton h-5 w-10 rounded" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="px-4 py-8 text-center">
          <p className="text-[13px] text-[var(--text-secondary)]">Results unavailable</p>
          <p className="text-[11px] text-[var(--text-muted)] mt-1">{error}</p>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && results.length === 0 && (
        <div className="px-4 py-8 text-center">
          <p className="text-[13px] text-[var(--text-muted)]">
            {liveStatus && !liveStatus.finished ? 'Competition not started yet' : 'No results yet'}
          </p>
        </div>
      )}

      {/* Full leaderboard */}
      {!loading && results.length > 0 && (
        <div className="flex flex-col px-4">
          {results.map((r, i) => {
            const [firstname, surname] = splitName(r.athlete.displayName);
            const clubLabel = r.club.name ?? r.club.code ?? '';
            const tens = r.scores.tens != null ? `${r.scores.tens}×10` : null;
            const xs = r.scores.xs != null ? `${r.scores.xs}×X` : null;
            const meta = [clubLabel, [tens, xs].filter(Boolean).join(' ')].filter(Boolean).join(' · ');
            const hasDetail = arrowData != null;
            const isLive = liveStatus && !liveStatus.finished;
            const arrowProgress = isLive && r.arrowsShot < liveStatus.maxArrows
              ? `${r.arrowsShot}/${liveStatus.maxArrows}`
              : null;

            return (
              <button
                key={i}
                onClick={() => hasDetail && openDetail(r.athlete.displayName)}
                disabled={!hasDetail}
                className={`w-full text-left flex items-center gap-3 py-3 border-b border-[var(--border-subtle)] transition-colors relative ${
                  hasDetail ? 'cursor-pointer active:bg-[var(--bg-hover)]' : 'cursor-default'
                }`}
              >
                {/* Rank */}
                <span className={`text-[13px] font-black tabular-nums w-6 text-right shrink-0 ${rankColor(r.rank)}`}>
                  {r.rank}
                </span>

                {/* Name + meta */}
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] leading-snug truncate">
                    <span className="font-bold text-[var(--text-primary)] uppercase tracking-tight">{surname}</span>
                    {firstname ? <span className="font-normal text-[var(--text-secondary)] normal-case tracking-normal ml-1">{toTitle(firstname)}</span> : null}
                  </p>
                  {meta && <p className="text-[10.5px] text-[var(--text-muted)] mt-0.5 truncate">{meta}</p>}
                </div>

                {/* Score + arrow progress */}
                <div className="flex flex-col items-end shrink-0">
                  <span className="text-[18px] font-black tabular-nums text-[var(--text-primary)] leading-none">
                    {r.scores.total}
                  </span>
                  {arrowProgress && (
                    <span className="text-[9px] text-[var(--text-muted)] tabular-nums leading-none mt-0.5">
                      {arrowProgress}
                    </span>
                  )}
                </div>

                {/* Detail affordance */}
                {hasDetail && <ChevronRight size={14} className="text-[var(--text-muted)] shrink-0 -mr-1" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
