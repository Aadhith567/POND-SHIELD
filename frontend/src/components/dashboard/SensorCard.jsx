import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

const STATUS_STYLES = {
  good: 'text-teal-700 bg-teal-100',
  warn: 'text-amber-700 bg-amber-100',
  bad: 'text-crimson-700 bg-crimson-100',
};

export default function SensorCard({ label, value, unit, status = 'good', trend, lastUpdated, icon: Icon }) {
  const TrendIcon = trend === 'up' ? ArrowUp : trend === 'down' ? ArrowDown : Minus;
  const trendColor = trend === 'up' ? 'text-crimson-600' : trend === 'down' ? 'text-teal-600' : 'text-ink-faint';

  return (
    <div className="rounded-xl2 border border-line bg-surface p-4 shadow-panel">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          {Icon && <Icon size={15} className="text-teal-700" />}
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
        </div>
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLES[status]}`}>
          {status === 'good' ? 'Normal' : status === 'warn' ? 'Watch' : 'Alert'}
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="font-display data-mono text-2xl font-semibold text-ink">{value}</span>
        <span className="text-xs text-ink-faint">{unit}</span>
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-ink-faint">
        <span className={`inline-flex items-center gap-0.5 ${trendColor}`}>
          <TrendIcon size={11} /> {trend === 'flat' ? 'stable' : trend}
        </span>
        <span>{lastUpdated}</span>
      </div>
    </div>
  );
}
