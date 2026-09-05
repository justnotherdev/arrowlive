'use client';

import { useState, useEffect } from 'react';
import { useSelectedTournament, type TournamentEvent } from './SelectedTournamentContext';
import { ChevronDown, Hash } from 'lucide-react';
import { ArrowTarget } from '@/components/shared/ArrowTarget';
import type { AthleteArrows, QualificationArrowsResponse } from '@/core/types';

interface QualResult {
  rank: number;
  athlete: { displayName: string };
  club: { code: string | null; name: string | null };
  members?: string[];
  scores: { total: number; tens: number | null; xs: number | null; distances: { label: string; score: number }[]; arrowAvg: number | null; distanceAvgs: number[] | null };
  qualificationStatus: 'qualified' | 'not-qualified' | null;
}

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export function QualificationLeaderboard() {
  const { selectedId, selectedCode, setSelectedCode, allEvents, setAllEvents, setEventsLoaded } = useSelectedTournament();
  const [results, setResults] = useState<QualResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [arrowData, setArrowData] = useState<QualificationArrowsResponse | null>(null);
  const [selectedAthlete, setSelectedAthlete] = useState<AthleteArrows | null>(null);
  const [showScores, setShowScores] = useState(false);

  // Fetch all events for this tournament and push to shared context
  useEffect(() => {
    if (!selectedId) return;

    let cancelled = false;

    async function loadEvents() {
      setResults([]);
      setError(null);
      setLoading(true);
      setArrowData(null);
      setSelectedAthlete(null);

      try {
        const [evData] = await Promise.all([
          fetch(`${API}/api/v1/tournaments/${selectedId}/events`).then(r => r.json()),
          fetch(`${API}/api/v1/tournaments/${selectedId}`).then(r => r.json()),
        ]);
        if (cancelled) return;

        const allEvts: TournamentEvent[] = (evData.events ?? []);
        setAllEvents(allEvts);
        setEventsLoaded(true);
        const qualEvents = allEvts.filter(e => e.availableResults.includes('qualification') && !e.isTeam);
        if (qualEvents.length > 0) {
          setSelectedCode(qualEvents[0].code);
        } else {
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setEventsLoaded(true);
          setLoading(false);
        }
      }
    }

    void loadEvents();
    return () => { cancelled = true; };
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selectedId || !selectedCode) return;

    let cancelled = false;

    async function loadQualification() {
      setLoading(true);
      setError(null);
      setArrowData(null);
      setSelectedAthlete(null);

      try {
        const [qualData, arrowsData] = await Promise.all([
          fetch(`${API}/api/v1/tournaments/${selectedId}/events/${selectedCode}/qualification`).then(r => r.json()),
          fetch(`${API}/api/v1/tournaments/${selectedId}/events/${selectedCode}/arrows`).then(r => r.json()).catch(() => null),
        ]);
        if (cancelled) return;

        if (qualData.error) {
          setError(qualData.error.message);
          setResults([]);
        } else {
          setResults(qualData.results ?? []);
        }
        if (arrowsData?.athletes?.length) {
          setArrowData(arrowsData);
          setSelectedAthlete(arrowsData.athletes[0]);
        }
      } catch {
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadQualification();
    return () => { cancelled = true; };
  }, [selectedId, selectedCode]);

  const qualEvents = allEvents.filter(e => e.availableResults.includes('qualification')).filter((e, i, arr) => arr.findIndex(x => x.code === e.code) === i);
  const selectedDiscipline = allEvents.find(e => e.code === selectedCode)?.discipline ?? null;
  const top = results.slice(0, 8);
  const avg = results.length > 0
    ? Math.round(results.reduce((s, r) => s + r.scores.total, 0) / results.length)
    : null;
  const highest = top[0]?.scores.total ?? 0;
  const cutIdx = results.findIndex(r => r.qualificationStatus === 'not-qualified');
  const cutScore = cutIdx > 0 ? results[cutIdx - 1]?.scores.total : null;

  function selectAthlete(displayName: string) {
    if (!arrowData) return;
    const nameParts = displayName.toLowerCase().split(' ').filter(Boolean);
    const match = arrowData.athletes.find(a => {
      const aName = a.name.toLowerCase();
      return nameParts.every(part => aName.includes(part));
    }) ?? arrowData.athletes.find(a =>
      a.name.toLowerCase().includes(nameParts[nameParts.length - 1])
    );
    if (match) setSelectedAthlete(match);
  }

  if (!selectedId) return (
    <div className="flex items-center justify-center h-full text-[12px] text-[var(--text-muted)]">
      Select a tournament
    </div>
  );

  if (loading) return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3 pb-2 shrink-0 border-b border-[var(--border)]">
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton h-7 w-16 rounded-lg" />
      </div>
      <div className="flex items-center gap-4 px-4 py-2 shrink-0 border-b border-[var(--border)]">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div>
              <div className="skeleton h-4 w-8 rounded mb-1" />
              <div className="skeleton h-2.5 w-12 rounded" />
            </div>
            {i < 2 && <div className="w-px h-5 bg-[var(--border)]" />}
          </div>
        ))}
      </div>
      <div className="flex flex-col md:flex-row md:flex-1 md:min-h-0 md:overflow-hidden">
        <div className="md:[flex:4] md:border-r md:border-[var(--border)]">
          <div className="max-h-[185px] overflow-y-auto md:max-h-none md:flex-1 md:overflow-y-auto">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-[var(--border)]">
                <th className="text-left pl-4 pr-1 py-1.5 text-[10px] font-medium text-[var(--text-muted)] w-6">#</th>
                <th className="text-left px-2 py-1.5 text-[10px] font-medium text-[var(--text-muted)]">Athlete</th>
                <th className="text-right px-2 py-1.5 text-[10px] font-medium text-[var(--text-muted)]">Total</th>
                <th className="text-right px-2 py-1.5 text-[10px] font-medium text-[var(--text-muted)]">Xs</th>
                <th className="text-right pl-2 pr-4 py-1.5 text-[10px] font-medium text-[var(--text-muted)] w-8">10s</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="border-b border-[var(--border-subtle)]">
                  <td className="pl-4 pr-1 py-2.5"><div className="skeleton h-3 w-3 rounded" /></td>
                  <td className="px-2 py-2.5">
                    <div className="skeleton h-3 w-36 rounded mb-1.5" />
                    <div className="skeleton h-2.5 w-24 rounded" />
                  </td>
                  <td className="px-2 py-2.5 text-right"><div className="skeleton h-3 w-8 rounded ml-auto" /></td>
                  <td className="px-2 py-2.5 text-right"><div className="skeleton h-3 w-5 rounded ml-auto" /></td>
                  <td className="pl-2 pr-4 py-2.5 text-right"><div className="skeleton h-3 w-5 rounded ml-auto" /></td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
        {/* Mobile: target + vertical stats side by side */}
        <div className="flex items-center gap-3 px-3 pt-4 pb-3 border-t border-[var(--border)] md:hidden">
          <div className="skeleton rounded-full shrink-0" style={{ width: 260, height: 260 }} />
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-1">
                <div className="skeleton h-2 w-8 rounded" />
                <div className="skeleton h-4 w-10 rounded" />
              </div>
            ))}
          </div>
        </div>
        {/* Desktop: target + stats below */}
        <div className="hidden md:flex flex-col md:[flex:3] items-center justify-center px-3 py-4 gap-3">
          <div className="skeleton rounded-full" style={{ width: 315, height: 315 }} />
          <div className="flex gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div className="skeleton h-2 w-8 rounded" />
                <div className="skeleton h-4 w-10 rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:h-full md:overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-3 pb-2 shrink-0 border-b border-[var(--border)]">
        <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Qualification</span>
        <div className="flex items-center gap-2">
          {qualEvents.length > 0 && (
            <div className="relative">
              <select
                value={selectedCode}
                onChange={e => setSelectedCode(e.target.value)}
                className="appearance-none bg-[var(--bg-hover)] border border-[var(--border)] rounded-lg px-2.5 py-1 text-[11px] text-[var(--text-primary)] outline-none cursor-pointer pr-6"
              >
                {qualEvents.map(e => (
                  <option key={e.code} value={e.code} style={{ background: 'var(--bg-secondary)' }}>{e.code}</option>
                ))}
              </select>
            <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
          </div>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:flex-1 md:min-h-0 md:overflow-hidden">
        <div className={`flex flex-col min-w-0 ${selectedAthlete ? 'md:[flex:4] md:border-r md:border-[var(--border)]' : 'w-full'}`}>
          {results.length > 0 && (
            <div className="hidden md:flex items-center gap-3 px-4 py-1.5 shrink-0 border-b border-[var(--border)]">
              {[
                { label: 'Archers', value: results.length },
                { label: 'High', value: highest },
                { label: 'Avg', value: avg },
                ...(cutScore ? [{ label: 'Cut', value: cutScore }] : []),
              ].map((s, i, arr) => (
                <div key={s.label} className="flex items-center gap-3">
                  <div>
                    <p className={`text-[14px] font-bold tabular-nums ${s.label === 'Cut' ? 'text-[var(--accent-red)]' : 'text-[var(--text-primary)]'}`}>{s.value}</p>
                    <p className="text-[9px] text-[var(--text-muted)] uppercase tracking-wider">{s.label}</p>
                  </div>
                  {i < arr.length - 1 && <div className="w-px h-5 bg-[var(--border)]" />}
                </div>
              ))}
            </div>
          )}
          <div className="max-h-[185px] overflow-y-auto md:max-h-none md:flex-1 md:overflow-y-auto">
            {top.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-1 text-center px-6">
                {error
                  ? <><p className="text-[12px] font-medium text-[var(--text-secondary)]">Results unavailable</p><p className="text-[10px] text-[var(--text-muted)]">{error}</p></>
                  : <p className="text-[12px] text-[var(--text-muted)]">No results yet</p>
                }
              </div>
            ) : (
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--border)] sticky top-0 bg-[var(--bg-card)]">
                    <th className="text-left pl-4 pr-1 py-1.5 text-[10px] font-medium text-[var(--text-muted)] w-6">#</th>
                    <th className="text-left px-2 py-1.5 text-[10px] font-medium text-[var(--text-muted)]">Athlete</th>
                    <th className="text-right px-2 py-1.5 text-[10px] font-medium text-[var(--text-muted)]">Total</th>
                    <th className="text-right px-2 py-1.5 text-[10px] font-medium text-[var(--text-muted)]">Xs</th>
                    <th className="text-right pl-2 pr-4 py-1.5 text-[10px] font-medium text-[var(--text-muted)] w-8">10s</th>
                  </tr>
                </thead>
                <tbody>
                  {top.map((r, i) => {
                    const nameParts = r.athlete.displayName.toLowerCase().split(' ').filter(Boolean);
                    const isSelected = selectedAthlete
                      ? nameParts.every(part => selectedAthlete.name.toLowerCase().includes(part))
                      : false;
                    return (
                      <tr
                        key={i}
                        onClick={() => selectAthlete(r.athlete.displayName)}
                        className={`border-b border-[var(--border-subtle)] transition-colors cursor-pointer ${
                          isSelected ? 'bg-[var(--accent-navy-dim)]' : 'hover:bg-[var(--bg-hover)]'
                        }`}
                      >
                        <td className="pl-4 pr-1 py-2">
                          <span className={`text-[12px] font-bold tabular-nums ${r.rank === 1 ? 'text-[var(--accent-gold)]' : r.rank <= 3 ? 'text-[var(--accent-navy)]' : 'text-[var(--text-muted)]'}`}>{r.rank}</span>
                        </td>
                        <td className="px-2 py-2">
                          <p className="text-[12px] font-medium text-[var(--text-primary)]">{r.athlete.displayName}</p>
                          {r.members && r.members.length > 0
                            ? <p className="text-[9.5px] text-[var(--text-muted)] mt-0.5 leading-snug">{r.members.join(' · ')}</p>
                            : <p className="text-[10px] text-[var(--text-muted)] mt-0.5">{r.club.name ?? r.club.code ?? ''}</p>
                          }
                        </td>
                        <td className="px-2 py-2 text-right">
                          <span className="text-[13px] font-bold text-[var(--text-primary)] tabular-nums">{r.scores.total}</span>
                        </td>
                        <td className="px-2 py-2 text-right text-[var(--text-muted)] tabular-nums text-[11px]">
                          {r.scores.xs ?? '—'}
                        </td>
                        <td className="pl-2 pr-4 py-2 text-right text-[var(--text-muted)] tabular-nums text-[11px]">
                          {r.scores.tens ?? '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {selectedAthlete && results.length > 0 && (() => {
          const nameParts = selectedAthlete.name.toLowerCase().split(' ').filter(Boolean);
          const qualResult = results.find(r => {
            const rName = r.athlete.displayName.toLowerCase();
            return nameParts.every(p => rName.includes(p));
          });
          const distAvgs = qualResult?.scores.distanceAvgs ?? null;
          const distScores = qualResult?.scores.distances ?? [];
          const arrowAvg = qualResult?.scores.arrowAvg ?? null;
          const trend = distAvgs && distAvgs.length >= 2 ? distAvgs[distAvgs.length - 1] - distAvgs[0] : null;
          return (
            <div className="flex flex-col w-full md:w-auto md:[flex:3] shrink-0 md:shrink px-3 pt-4 pb-3 gap-3 border-t md:border-t-0 border-[var(--border)]">
              {/* Mobile: target left, vertical stats right */}
              <div className="flex items-center gap-3 md:hidden">
                <ArrowTarget distances={selectedAthlete.distances} discipline={selectedDiscipline ?? 'recurve'} size={310} showScores={false} />
                {distScores.length > 0 && (
                  <div className="flex flex-col gap-2 shrink-0">
                    {distScores.map((d, i) => (
                      <div key={i} className="flex flex-col">
                        <span className="text-[9px] font-medium text-[var(--text-muted)] uppercase tracking-wider">{d.label !== `dist-${i + 1}` ? d.label : `D${i + 1}`}</span>
                        <span className="text-[13px] font-bold tabular-nums text-[var(--text-primary)]">{d.score}</span>
                      </div>
                    ))}
                    {arrowAvg != null && (
                      <div className="flex flex-col">
                        <span className="text-[9px] font-medium text-[var(--text-muted)] uppercase tracking-wider">Avg</span>
                        <span className="text-[13px] tabular-nums text-[var(--text-muted)]">{arrowAvg.toFixed(1)}</span>
                      </div>
                    )}
                    {trend != null && (
                      <div className="flex flex-col">
                        <span className="text-[9px] font-medium text-[var(--text-muted)] uppercase tracking-wider">Trend</span>
                        <span className={`text-[13px] font-bold tabular-nums ${trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-[var(--accent-red)]' : 'text-[var(--text-muted)]'}`}>
                          {trend > 0 ? '+' : ''}{trend.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              {/* Desktop: target fills space, stats table at bottom */}
              <div className="hidden md:flex flex-col flex-1 min-h-0 items-center relative">
                {selectedAthlete && (
                  <button
                    onClick={() => setShowScores(s => !s)}
                    className={`absolute top-2 right-2 flex items-center justify-center w-7 h-7 rounded-lg border transition-colors cursor-pointer z-10 ${showScores ? 'bg-[var(--accent-navy)] border-[var(--accent-navy)] text-white' : 'bg-[var(--bg-hover)] border-[var(--border)] text-[var(--text-muted)]'}`}
                  >
                    <Hash size={12} />
                  </button>
                )}
                <div className="flex-1 flex items-center justify-center min-h-0">
                  <ArrowTarget distances={selectedAthlete.distances} discipline={selectedDiscipline ?? 'recurve'} size={310} showScores={showScores} />
                </div>
                {distScores.length > 0 && (
                  <table className="text-[11px] mt-2">
                    <thead>
                      <tr className="border-b border-[var(--border)]">
                        {distScores.map((d, i) => (
                          <th key={i} className="text-right px-2 py-1 text-[10px] font-medium text-[var(--text-muted)]">{d.label !== `dist-${i + 1}` ? d.label : `D${i + 1}`}</th>
                        ))}
                        <th className="text-right px-2 py-1 text-[10px] font-medium text-[var(--text-muted)]">Avg</th>
                        <th className="text-right px-2 py-1 text-[10px] font-medium text-[var(--text-muted)]">Trend</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        {distScores.map((d, i) => (
                          <td key={i} className="py-1.5 px-2 text-right font-semibold tabular-nums text-[var(--text-primary)]">{d.score}</td>
                        ))}
                        <td className="py-1.5 px-2 text-right tabular-nums text-[var(--text-muted)]">
                          {arrowAvg != null ? arrowAvg.toFixed(1) : '—'}
                        </td>
                        <td className="py-1.5 px-2 text-right tabular-nums font-semibold">
                          {trend != null
                            ? <span className={trend > 0 ? 'text-emerald-400' : trend < 0 ? 'text-[var(--accent-red)]' : 'text-[var(--text-muted)]'}>{trend > 0 ? '+' : ''}{trend.toFixed(1)}</span>
                            : <span className="text-[var(--text-muted)]">—</span>}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
