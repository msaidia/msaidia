import { notFound } from 'next/navigation';
import { getMatchById } from '@/lib/data';

export default function MatchDetailsPage({ params }) {
  const match = getMatchById(params.id);
  if (!match) return notFound();

  return (
    <div className="space-y-6">
      <div className="card">
        <p className="text-sm text-slate-400">{match.competition} • {match.country}</p>
        <h1 className="mt-2 text-3xl font-black">{match.homeTeam} {match.score.home} - {match.score.away} {match.awayTeam}</h1>
        <p className="text-slate-300">Status: {match.status} {match.status === 'Live' ? `(${match.minute}')` : ''} • Stadium: {match.stadium}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="mb-2 font-bold">Match Timeline</h2>
          <ul className="space-y-2 text-sm text-slate-300">
            {match.timeline.length ? match.timeline.map((item) => <li key={item}>• {item}</li>) : <li>No key events yet.</li>}
          </ul>
        </div>
        <div className="card">
          <h2 className="mb-2 font-bold">Goal Scorers</h2>
          <ul className="space-y-1 text-sm text-slate-300">
            {match.scorers.length ? match.scorers.map((player) => <li key={player}>{player}</li>) : <li>No scorers yet.</li>}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card"><h3 className="font-semibold">Possession</h3><p>{match.stats.possession}</p></div>
        <div className="card"><h3 className="font-semibold">Shots</h3><p>{match.stats.shots}</p></div>
        <div className="card"><h3 className="font-semibold">Corners</h3><p>{match.stats.corners}</p></div>
      </div>

      <div className="card">
        <h2 className="font-bold">Broadcasting</h2>
        <p className="text-slate-300">{match.channel}</p>
      </div>
    </div>
  );
}
