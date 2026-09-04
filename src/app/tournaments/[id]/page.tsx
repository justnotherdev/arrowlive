import { getTournament, getTournamentEvents, getQualificationResults } from '@/core/api';
import { TournamentHeader } from '@/components/dashboard/TournamentHeader';
import { StatsBar } from '@/components/dashboard/StatsBar';
import { LiveStandings } from '@/components/dashboard/LiveStandings';
import { TrackVisit } from '@/components/dashboard/TrackVisit';

export default async function TournamentPage({ params }: PageProps<'/tournaments/[id]'>) {
  const { id } = await params;

  const [tournament, events] = await Promise.all([
    getTournament(id),
    getTournamentEvents(id),
  ]);

  const firstQualEvent = events.events.find(
    e => !e.isTeam && e.availableResults.includes('qualification')
  );

  const qualResults = firstQualEvent
    ? await getQualificationResults(id, firstQualEvent.code).catch(() => null)
    : null;

  const liveMatchCount = events.events.filter(
    e => !e.isTeam && e.availableResults.includes('final-ranking')
  ).length;

  return (
    <div className="p-3">
      <TrackVisit tournament={tournament} />
      <TournamentHeader tournament={tournament} events={events} />
      {qualResults && (
        <StatsBar results={qualResults.results} liveMatchCount={liveMatchCount} />
      )}
      {qualResults && firstQualEvent && (
        <LiveStandings
          initialResults={qualResults.results}
          initialEventCode={firstQualEvent.code}
          events={events.events}
          tournamentId={id}
        />
      )}
    </div>
  );
}
