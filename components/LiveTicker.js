'use client';

import { useEffect, useState } from 'react';

export default function LiveTicker({ liveMatches }) {
  const [minutes, setMinutes] = useState(liveMatches);

  useEffect(() => {
    const t = setInterval(() => {
      setMinutes((prev) => prev.map((m) => ({ ...m, minute: Math.min(90, m.minute + 1) })));
    }, 10000);
    return () => clearInterval(t);
  }, []);

  if (!minutes.length) return <p className="text-slate-400">No live matches right now.</p>;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {minutes.map((match) => (
        <div key={match.id} className="card">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="font-semibold">{match.homeTeam} vs {match.awayTeam}</h3>
            <span className="rounded bg-red-500/20 px-2 py-1 text-xs text-red-300">LIVE {match.minute}'</span>
          </div>
          <p className="mb-1 text-lg font-bold">{match.score.home} - {match.score.away}</p>
          <p className="text-sm text-slate-300">{match.competition} • {match.channel}</p>
          <p className="text-xs text-slate-400">🟨 {match.cards.yellow} • 🟥 {match.cards.red}</p>
        </div>
      ))}
    </div>
  );
}
