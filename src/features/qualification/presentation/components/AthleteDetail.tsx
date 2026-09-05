'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronLeft } from 'lucide-react';
import { ArrowTarget } from '@/components/shared/ArrowTarget';
import type { AthleteArrows, DistanceScore } from '@/core/types';
import type { QualResult } from '@/features/qualification/domain/types';

function splitName(name: string): [string, string] {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length <= 1) return ['', name];
  const surnames = parts.filter(p => p === p.toUpperCase() && /[A-Z]/.test(p));
  const firstnames = parts.filter(p => p !== p.toUpperCase() || !/[A-Z]/.test(p));
  if (surnames.length > 0) return [firstnames.join(' '), surnames.join(' ')];
  return [parts.slice(0, -1).join(' '), parts[parts.length - 1]];
}

function toTitle(s: string): string {
  return s.replace(/\S+/g, w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

interface AthleteDetailProps {
  athlete: AthleteArrows;
  result: QualResult | undefined;
  discipline: string | null;
  rank: number | null;
  onBack: () => void;
}

export function AthleteDetail({ athlete, result, discipline, rank, onBack }: AthleteDetailProps) {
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

      {/* Score + discipline context */}
      <div className="text-center pb-1">
        {(discipline || rank != null) && (
          <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider">
            {[discipline, rank != null ? `Rank #${rank}` : null].filter(Boolean).join(' · ')}
          </p>
        )}
        {total != null && (
          <p className="text-[28px] font-black tabular-nums text-[var(--accent-navy)] leading-none mt-0.5">{total}</p>
        )}
      </div>

      {/* Arrow target */}
      <div ref={targetContainerRef} className="flex-1 flex items-center justify-center w-full min-h-0 overflow-hidden">
        <ArrowTarget
          distances={athlete.distances}
          discipline={discipline ?? 'recurve'}
          size={targetSize}
          showScores={false}
        />
      </div>
      <p className="text-[10px] text-[var(--text-muted)] text-center px-6 pb-1 shrink-0">Arrow positions are estimated</p>

      {/* Metric grid */}
      {(distScores.length > 0 || arrowAvg != null || tens != null || trend != null) && (() => {
        const cells: { label: string; value: React.ReactNode }[] = [
          ...distScores.map((d: DistanceScore, i: number) => ({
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
