import { useEffect, useMemo, useState } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import SensorLineChart from '../charts/SensorLineChart';
import { api } from '../services/api';
import { formatTime } from '../utils/status';

const RANGES = [
  { label: 'Today', hours: 24 },
  { label: '7 Days', hours: 24 * 7 },
  { label: '30 Days', hours: 24 * 30 },
  { label: '3 Months', hours: 24 * 90 },
  { label: '6 Months', hours: 24 * 180 },
  { label: '1 Year', hours: 24 * 365 },
];

function trendPct(series, key) {
  if (series.length < 2) return 0;
  const first = series[0][key];
  const last = series[series.length - 1][key];
  if (!first) return 0;
  return Math.round(((last - first) / first) * 100);
}

export default function Analytics() {
  const [ponds, setPonds] = useState([]);
  const [selectedPond, setSelectedPond] = useState('');
  const [readings, setReadings] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [range, setRange] = useState(RANGES[2]);

  useEffect(() => {
    api.getPonds().then((p) => {
      setPonds(p);
      if (p.length) setSelectedPond(p[0].pondId);
    });
  }, []);

  useEffect(() => {
    if (!selectedPond) return;
    Promise.all([api.getPondSensors(selectedPond), api.getIncidents({ pondId: selectedPond })]).then(([r, i]) => {
      setReadings(r);
      setIncidents(i);
    });
  }, [selectedPond]);

  const inRange = useMemo(() => {
    const cutoff = Date.now() - range.hours * 60 * 60 * 1000;
    const filtered = readings.filter((r) => new Date(r.timestamp).getTime() >= cutoff);
    return (filtered.length ? filtered : readings).map((r) => ({ label: formatTime(r.timestamp).slice(0, 5), ...r }));
  }, [readings, range]);

  const healthSeries = inRange.map((r) => ({
    label: r.label,
    score: Math.max(0, Math.min(100, Math.round(70 - (r.turbidity - 20) * 0.4 + (r.dissolvedOxygen - 5) * 4))),
  }));

  const trends = [
    { label: 'Turbidity', key: 'turbidity', unit: 'NTU' },
    { label: 'Dissolved Oxygen', key: 'dissolvedOxygen', unit: 'mg/L' },
    { label: 'Water Level', key: 'waterLevel', unit: 'm' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Historical Data"
        title="Analytics"
        subtitle="Long-range trends across sensor parameters and incident volume."
        actions={
          <select
            value={selectedPond}
            onChange={(e) => setSelectedPond(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30"
          >
            {ponds.map((p) => <option key={p.pondId} value={p.pondId}>{p.name} ({p.pondId})</option>)}
          </select>
        }
      />

      <div className="flex rounded-lg border border-line bg-surface p-1 mb-6 w-fit flex-wrap">
        {RANGES.map((opt) => (
          <button
            key={opt.label}
            onClick={() => setRange(opt)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              range.label === opt.label ? 'bg-teal-700 text-white' : 'text-ink-soft hover:bg-paper'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {trends.map((t) => {
          const pct = trendPct(inRange, t.key);
          const up = pct >= 0;
          return (
            <Card key={t.key}>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{t.label}</p>
              <div className="flex items-center gap-1.5 mt-2">
                {up ? <TrendingUp size={16} className="text-crimson-600" /> : <TrendingDown size={16} className="text-teal-600" />}
                <span className={`font-display data-mono text-xl font-semibold ${up ? 'text-crimson-600' : 'text-teal-600'}`}>
                  {up ? '+' : ''}{pct}%
                </span>
              </div>
              <p className="text-xs text-ink-faint mt-1">over {range.label.toLowerCase()}</p>
            </Card>
          );
        })}
      </div>

      <Card className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Estimated Health Score Trend</p>
        <SensorLineChart data={healthSeries} dataKey="score" color="#14746A" unit="pts" height={220} />
      </Card>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Turbidity (NTU)</p>
          <SensorLineChart data={inRange} dataKey="turbidity" color="#C1622B" unit="NTU" />
        </Card>
        <Card>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Dissolved Oxygen (mg/L)</p>
          <SensorLineChart data={inRange} dataKey="dissolvedOxygen" color="#116054" unit="mg/L" />
        </Card>
      </div>

      <Card padded={false}>
        <div className="px-5 pt-5">
          <p className="font-display font-semibold text-ink">Incidents Over Time</p>
        </div>
        <div className="p-5">
          {incidents.length === 0 ? (
            <p className="text-sm text-ink-faint text-center py-6">No incidents recorded for this pond.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {incidents.slice(0, 10).map((i) => (
                <div key={i.id} className="rounded-lg bg-paper p-3 text-center">
                  <p className="text-[11px] text-ink-faint">{i.date}</p>
                  <p className="text-xs font-medium text-ink mt-1">{i.type}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
