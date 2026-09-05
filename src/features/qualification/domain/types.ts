import type { DistanceScore, QualificationLiveStatus } from '@/core/types';

export interface QualResult {
  rank: number;
  athlete: { displayName: string };
  club: { code: string | null; name: string | null };
  members?: string[];
  scores: {
    total: number;
    tens: number | null;
    xs: number | null;
    distances: DistanceScore[];
    arrowAvg: number | null;
    distanceAvgs: number[] | null;
  };
  qualificationStatus: 'qualified' | 'not-qualified' | null;
  arrowsShot: number;
}

export type { QualificationLiveStatus };
