import type { BracketResults } from '@/core/types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

export async function fetchBracketResults(
  tournamentId: string,
  eventCode: string,
  bust = false,
): Promise<BracketResults> {
  const url = `${BASE}/api/v1/tournaments/${tournamentId}/events/${eventCode}/brackets`;
  const r = await fetch(url, bust ? { headers: { 'Cache-Control': 'no-cache' } } : undefined);
  const data = await r.json();
  if (data.error) throw new Error(data.error.message);
  return data;
}
