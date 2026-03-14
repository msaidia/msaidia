import { channels, competitions, matches } from '@/lib/data';

export default function AdminPage() {
  const featured = matches.filter((m) => m.featured);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black">Admin Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="card"><p className="text-sm text-slate-400">Matches</p><p className="text-3xl font-bold">{matches.length}</p></div>
        <div className="card"><p className="text-sm text-slate-400">Channels</p><p className="text-3xl font-bold">{channels.length}</p></div>
        <div className="card"><p className="text-sm text-slate-400">Competitions</p><p className="text-3xl font-bold">{competitions.length}</p></div>
        <div className="card"><p className="text-sm text-slate-400">Highlighted</p><p className="text-3xl font-bold">{featured.length}</p></div>
      </div>

      <div className="card">
        <h2 className="mb-2 font-bold">Management</h2>
        <ul className="list-disc pl-5 text-slate-300">
          <li>Manage matches</li>
          <li>Manage TV channels</li>
          <li>Highlight important matches</li>
          <li>Add competitions</li>
        </ul>
      </div>
    </div>
  );
}
