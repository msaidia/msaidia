'use client';

export default function FilterBar({ filters, setFilters, leagues, channels }) {
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="card mb-6 grid gap-3 md:grid-cols-6">
      <input
        placeholder="Search team..."
        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
        value={filters.search}
        onChange={(e) => update('search', e.target.value)}
      />
      <select className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2" value={filters.competition} onChange={(e) => update('competition', e.target.value)}>
        <option value="">All competitions</option>
        {leagues.map((league) => <option key={league}>{league}</option>)}
      </select>
      <input
        placeholder="Country"
        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2"
        value={filters.country}
        onChange={(e) => update('country', e.target.value)}
      />
      <select className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2" value={filters.channel} onChange={(e) => update('channel', e.target.value)}>
        <option value="">All channels</option>
        {channels.map((channel) => <option key={channel.id}>{channel.name}</option>)}
      </select>
      <label className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm">
        <input type="checkbox" checked={filters.liveOnly} onChange={(e) => update('liveOnly', e.target.checked)} /> Live only
      </label>
      <button className="rounded-lg bg-accent px-3 py-2 font-semibold text-slate-900" onClick={() => setFilters({ search: '', competition: '', country: '', channel: '', liveOnly: false })}>Reset</button>
    </div>
  );
}
