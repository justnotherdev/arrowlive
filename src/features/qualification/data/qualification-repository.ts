import type { QualResult, QualificationLiveStatus } from '../domain/types';
import type { QualificationArrowsResponse } from '@/core/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export interface QualificationData {
  results: QualResult[];
  liveStatus: QualificationLiveStatus | null;
}

export async function fetchQualificationResults(
  tournamentId: string,
  eventCode: string,
  bust = false,
): Promise<QualificationData> {
  const url = `${BASE}/api/v1/tournaments/${tournamentId}/events/${eventCode}/qualification`;
  const r = await fetch(url, bust ? { headers: { 'Cache-Control': 'no-cache' } } : undefined);
  const data = await r.json();
  if (data.error) throw new Error(data.error.message);
  return { results: data.results ?? [], liveStatus: data.liveStatus ?? null };
}

export async function fetchQualificationArrows(
  tournamentId: string,
  eventCode: string,
  bust = false,
): Promise<QualificationArrowsResponse | null> {
  try {
    const r = await fetch(`${BASE}/api/v1/tournaments/${tournamentId}/events/${eventCode}/arrows`, bust ? { headers: { 'Cache-Control': 'no-cache' } } : undefined);
    const data = await r.json();
    return data?.athletes?.length ? data : null;
  } catch {
    return null;
  }
}
