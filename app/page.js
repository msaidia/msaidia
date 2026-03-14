'use client';

import { useMemo, useState } from 'react';
import ChannelCard from '@/components/ChannelCard';
import FilterBar from '@/components/FilterBar';
import LiveTicker from '@/components/LiveTicker';
import MatchCard from '@/components/MatchCard';
import { channels, competitions, matches } from '@/lib/data';

export default function HomePage() {
  const [favorites, setFavorites] = useState([]);
  const [filters, setFilters] = useState({ search: '', competition: '', country: '', channel: '', liveOnly: false });

  const filteredMatches = useMemo(() => matches.filter((m) => {
    if (filters.search && !`${m.homeTeam} ${m.awayTeam}`.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.competition && m.competition !== filters.competition) return false;
    if (filters.country && !m.country.toLowerCase().includes(filters.country.toLowerCase())) return false;
    if (filters.channel && m.channel !== filters.channel) return false;
    if (filters.liveOnly && m.status !== 'Live') return false;
    return true;
  }), [filters]);

  const todayMatches = filteredMatches.filter((m) => m.date === '2026-03-14');
  const liveMatches = filteredMatches.filter((m) => m.status === 'Live');
  const trending = filteredMatches.filter((m) => m.trending);

  const toggleFavorite = (id) => {
    setFavorites((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-emerald-600/30 bg-gradient-to-r from-slate-900 to-emerald-900/30 p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-emerald-300">Live Football Intelligence</p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">Today’s Big Matches & Broadcast Channels</h1>
        <p className="mt-2 max-w-3xl text-slate-300">A fast, professional football dashboard with live score tracking, TV coverage, trend highlights, and competition-level filtering.</p>
      </section>

      <FilterBar filters={filters} setFilters={setFilters} leagues={competitions} channels={channels} />

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-bold">🔥 Trending Matches</h2>
          <div className="rounded bg-slate-800 px-3 py-1 text-xs text-slate-300">Ads Banner Slot</div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trending.map((match) => (
            <MatchCard key={match.id} match={match} onToggleFavorite={toggleFavorite} isFavorite={favorites.includes(match.id)} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">⚽ Live Matches</h2>
        <LiveTicker liveMatches={liveMatches} />
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">📅 Today’s Important Matches</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {todayMatches.map((match) => (
            <MatchCard key={match.id} match={match} onToggleFavorite={toggleFavorite} isFavorite={favorites.includes(match.id)} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">📡 TV Channels</h2>
        <div className="grid gap-4 md:grid-cols-4">
          {channels.map((channel) => <ChannelCard key={channel.id} channel={channel} />)}
        </div>
      </section>
    </div>
  );
}
