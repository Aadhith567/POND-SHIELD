import { useEffect, useState } from 'react';
import { Play, Pause, Waves } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import SensorLineChart from '../charts/SensorLineChart';
import { api } from '../services/api';
import { useDemoMode } from '../context/DemoModeContext';
import { formatTime } from '../utils/status';
import { SENSOR_META } from '../utils/sensorHelpers';

const RANGE_OPTIONS = [
  { label: '1 Hour', hours: 1 },
  { label: '6 Hours', hours: 6 },
  { label: '24 Hours', hours: 24 },
  { label: '7 Days', hours: 24 * 7 },
  { label: '30 Days', hours: 24 * 30 },
];

const CHART_COLORS = { ph: '#14746A', turbidity: '#C1622B', temperature: '#D9A441', dissolvedOxygen: '#116054', ecTds: '#9C4A22', waterLevel: '#0B3D34' };

export default function LiveMonitoring() {
  const [ponds, setPonds] = useState([]);
  const [selectedPond, setSelectedPond] = useState('');
  const [readings, setReadings] = useState([]);
  const [range, setRange] = useState(RANGE_OPTIONS[2]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const { running, start, stop, loading } = useDemoMode();

  useEffect(() => {
    api.getPonds().then((p) => {
      setPonds(p);
      if (p.length) setSelectedPond(p[0].pondId);
    });
  }, []);

  async function loadReadings() {
    if (!selectedPond) return;
    const data = await api.getPondSensors(selectedPond);
    const cutoff = Date.now() - range.hours * 60 * 60 * 1000;
    const inRange = data.filter((r) => new Date(r.timestamp).getTime() >= cutoff);
    setReadings((inRange.length ? inRange : data).slice(-60));
    setLastUpdated(new Date().toISOString());
  }

  useEffect(() => {
    loadReadings();
    const id = setInterval(loadReadings, 8000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPond, range]);

  const chartData = readings.map((r) => ({ label: formatTime(r.timestamp).slice(0, 5), ...r }));

  return (
    <div>
      <PageHeader
        eyebrow="Live Monitoring"
        title="Real-Time Sensor Feed"
        subtitle="Values shown are simulated in Demo Mode and reflect the same pipeline real ESP32 hardware will use."
        actions={
          <button
            onClick={running ? stop : start}
            disabled={loading}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              running ? 'bg-crimson-100 text-crimson-700 hover:bg-crimson-100/80' : 'bg-teal-700 text-white hover:bg-teal-800'
            }`}
          >
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? 'Pause Monitoring' : 'Start Live Monitoring'}
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="flex items-center gap-2">
          <Waves size={15} className="text-teal-700" />
          <select
            value={selectedPond}
            onChange={(e) => setSelectedPond(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30"
          >
            {ponds.map((p) => <option key={p.pondId} value={p.pondId}>{p.name} ({p.pondId})</option>)}
          </select>
        </div>

        <div className="flex rounded-lg border border-line bg-surface p-1">
          {RANGE_OPTIONS.map((opt) => (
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

        <span className="ml-auto text-xs text-ink-faint">
          Last updated: <span className="data-mono">{lastUpdated ? formatTime(lastUpdated) : '--'}</span>
        </span>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {Object.entries(SENSOR_META).map(([key, meta]) => (
          <Card key={key}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-ink">{meta.label}</p>
              <span className="text-xs text-ink-faint">{meta.unit || '—'}</span>
            </div>
            <SensorLineChart data={chartData} dataKey={key} color={CHART_COLORS[key]} unit={meta.unit} height={200} />
          </Card>
        ))}
      </div>
    </div>
  );
}
