export default function ChannelCard({ channel }) {
  return (
    <div className="card">
      <p className="text-2xl">{channel.logo}</p>
      <h3 className="mt-1 font-bold">{channel.name}</h3>
      <p className="mt-2 text-sm text-slate-300">Now: {channel.currentMatch}</p>
      <p className="text-xs text-slate-400">Next: {channel.nextMatch}</p>
    </div>
  );
}
