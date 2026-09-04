import type {
  Tournament,
  TournamentEvents,
  QualificationResultsResponse,
  FinalRankingResultsResponse,
  BracketResults,
} from '@/core/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export async function apiFetch<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { next: { revalidate: 30 }, ...opts });
  if (!res.ok) throw new Error(`API error ${res.status} for ${path}`);
  return res.json();
}

export function getTournament(id: string): Promise<Tournament> {
  return apiFetch(`/api/v1/tournaments/${id}`);
}

export function getTournamentEvents(id: string): Promise<TournamentEvents> {
  return apiFetch(`/api/v1/tournaments/${id}/events`);
}

export function getQualificationResults(id: string, code: string): Promise<QualificationResultsResponse> {
  return apiFetch(`/api/v1/tournaments/${id}/events/${code}/qualification`);
}

export function getFinalRankingResults(id: string, code: string): Promise<FinalRankingResultsResponse> {
  return apiFetch(`/api/v1/tournaments/${id}/events/${code}/final-ranking`);
}

export function getBracketResults(id: string, code: string): Promise<BracketResults> {
  return apiFetch(`/api/v1/tournaments/${id}/events/${code}/brackets`);
}
