import Link from 'next/link';

export default function MatchCard({ match, onToggleFavorite, isFavorite }) {
  return (
    <Link href={`/match/${match.id}`} className="card block">
      <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
        <span>{match.competition}</span>
        <span className={match.status === 'Live' ? 'text-red-400' : match.status === 'Finished' ? 'text-emerald-400' : 'text-slate-300'}>{match.status}</span>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
        <div>
          <p className="text-2xl">{match.homeLogo}</p>
          <p className="font-semibold">{match.homeTeam}</p>
        </div>
        <div>
          <p className="text-xl font-black">{match.score.home} - {match.score.away}</p>
          <p className="text-xs text-slate-400">{match.status === 'Live' ? `${match.minute}'` : match.startTime}</p>
        </div>
        <div>
          <p className="text-2xl">{match.awayLogo}</p>
          <p className="font-semibold">{match.awayTeam}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>{match.channel}</span>
        <span>{match.stadium}</span>
      </div>
      {onToggleFavorite && (
        <button
          className="mt-3 rounded-md border border-slate-600 px-3 py-1 text-xs"
          onClick={(e) => {
            e.preventDefault();
            onToggleFavorite(match.id);
          }}
        >
          {isFavorite ? '★ Favorited' : '☆ Favorite'}
        </button>
      )}
    </Link>
  );
}
