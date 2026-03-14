import { matches } from '@/lib/data';

export default function ResultsPage() {
  const finished = matches.filter((m) => m.status === 'Finished');

  return (
    <div>
      <h1 className="mb-4 text-2xl font-black">Recent Results</h1>
      <div className="space-y-3">
        {finished.map((match) => (
          <div key={match.id} className="card flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400">{match.date} • {match.competition}</p>
              <p className="font-semibold">{match.homeTeam} {match.score.home} - {match.score.away} {match.awayTeam}</p>
            </div>
            <span className="rounded bg-emerald-600/20 px-2 py-1 text-xs text-emerald-300">FT</span>
          </div>
        ))}
      </div>
    </div>
  );
}
