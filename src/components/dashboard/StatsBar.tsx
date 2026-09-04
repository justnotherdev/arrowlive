import type { QualificationResult } from '@/core/types';
import { Users, Target, TrendingUp, BarChart2, X, Radio } from 'lucide-react';

function computeStats(results: QualificationResult[], liveMatchCount: number) {
  const totalArchers = results.length;
  const totalScore = results.reduce((sum, r) => sum + r.scores.total, 0);
  const avgScore = totalArchers > 0 ? (totalScore / totalArchers).toFixed(1) : '0';
  const xCount = results.reduce((sum, r) => sum + (r.scores.xs ?? 0), 0);
  const arrowsPerEnd = results[0]?.scores.distances.length === 1 ? 60 : 72;
  const arrowsScored = totalArchers * arrowsPerEnd;
  const activeTargets = Math.ceil(totalArchers / 4);
  return { totalArchers, avgScore, xCount, arrowsScored, activeTargets, liveMatchCount };
}

interface Props {
  results: QualificationResult[];
  liveMatchCount: number;
}

export function StatsBar({ results, liveMatchCount }: Props) {
  const stats = computeStats(results, liveMatchCount);

  const tiles = [
    { icon: Users, value: stats.totalArchers, label: 'Total Archers' },
    { icon: Target, value: `${stats.activeTargets}/24`, label: 'Active Targets' },
    { icon: TrendingUp, value: stats.arrowsScored.toLocaleString(), label: 'Arrows Scored' },
    { icon: BarChart2, value: stats.avgScore, label: 'Avg Score' },
    { icon: X, value: stats.xCount, label: 'X Count' },
    { icon: Radio, value: stats.liveMatchCount, label: 'Live Matches' },
  ];

  return (
    <div className="grid grid-cols-6 gap-2 mb-2.5">
      {tiles.map(({ icon: Icon, value, label }) => (
        <div
          key={label}
          className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl px-4 py-3 flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded-lg bg-[var(--bg-hover)] flex items-center justify-center shrink-0">
            <Icon size={15} className="text-[var(--text-secondary)]" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <div className="text-[17px] font-bold text-[var(--text-primary)] leading-tight tabular-nums">{value}</div>
            <div className="text-[11px] text-[var(--text-muted)] leading-tight mt-0.5 truncate">{label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
