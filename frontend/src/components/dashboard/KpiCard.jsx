export default function KpiCard({ label, value, sub, accent = 'teal', icon: Icon }) {
  const accents = {
    teal: 'bg-teal-100 text-teal-700',
    amber: 'bg-amber-100 text-amber-700',
    crimson: 'bg-crimson-100 text-crimson-700',
    clay: 'bg-clay-100 text-clay-700',
  };
  return (
    <div className="rounded-xl2 border border-line bg-surface p-5 shadow-panel">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
        {Icon && (
          <div className={`grid h-8 w-8 place-items-center rounded-lg ${accents[accent]}`}>
            <Icon size={16} />
          </div>
        )}
      </div>
      <p className="mt-3 font-display text-3xl font-semibold text-ink data-mono">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-faint">{sub}</p>}
    </div>
  );
}
