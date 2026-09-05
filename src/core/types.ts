export interface Tournament {
  id: string;
  name: string | null;
  location: string | null;
  date: { start: string | null; end: string | null } | null;
  organizer: string | null;
  emblemUrl: string | null;
  status: string | null;
  source: { provider: string; url: string };
}

export interface EventSummary {
  code: string;
  name: string;
  discipline: string | null;
  gender: string | null;
  isTeam: boolean;
  availableResults: ResultPhase[];
}

export type ResultPhase = 'qualification' | 'final-ranking' | 'bracket';

export interface TournamentEvents {
  tournamentId: string;
  events: EventSummary[];
}

export interface DistanceScore {
  label: string;
  score: number;
}

export interface QualificationResult {
  rank: number;
  athlete: { displayName: string; country: string | null };
  club: { code: string | null; name: string | null };
  scores: {
    distances: DistanceScore[];
    total: number;
    tens: number | null;
    xs: number | null;
    arrowAvg: number | null;
    distanceAvgs: number[] | null;
  };
  qualificationStatus: 'qualified' | 'not-qualified' | null;
  arrowsShot: number;
}

export interface QualificationLiveStatus {
  finished: boolean;
  arrowsShot: number;
  maxArrows: number;
}

export interface QualificationResultsResponse {
  tournamentId: string;
  event: { code: string; name: string };
  phase: 'qualification';
  fetchedAt: string;
  sourceUpdatedAt: string | null;
  liveStatus: QualificationLiveStatus;
  results: QualificationResult[];
  source: { provider: string; url: string };
}

export interface ArrowScore {
  value: number;
  isX: boolean;
  isMiss: boolean;
}

export interface AthleteArrows {
  athleteId: string;
  name: string;
  clubCode: string | null;
  clubName: string | null;
  seed: number | null;
  totalScore: number;
  distances: ArrowScore[][];
  allArrows: ArrowScore[];
}

export interface QualificationArrowsResponse {
  tournamentId: string;
  eventCode: string;
  athletes: AthleteArrows[];
}

export interface BracketArcher {
  seed: number | null;
  name: string;
  members: string[];
  bye: boolean;
  clubCode: string | null;
  clubName: string | null;
  setScore: number | null;
  score: number | null;
  endScores: number[];
  arrows: string | null;
  avgMatch: number | null;
}

export interface BracketMatch {
  round: string;
  archerA: BracketArcher;
  archerB: BracketArcher;
  winner: 'A' | 'B' | null;
}

export interface BracketResults {
  eventName: string;
  rounds: string[];
  matches: BracketMatch[];
  scoringMode: 'sets' | 'cumulative';
}

export interface FinalRankingResult {
  rank: number;
  athlete: { displayName: string; country: string | null };
  club: { code: string | null; name: string | null };
}

export interface FinalRankingResultsResponse {
  tournamentId: string;
  event: { code: string; name: string };
  phase: 'final-ranking';
  fetchedAt: string;
  sourceUpdatedAt: string | null;
  results: FinalRankingResult[];
  source: { provider: string; url: string };
}
