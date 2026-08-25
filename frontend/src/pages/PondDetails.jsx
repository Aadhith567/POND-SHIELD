import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Droplets, Waves, Thermometer, Gauge, Zap, ArrowUpDown, Cpu, Camera, Wifi } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import HealthScoreGauge from '../components/common/HealthScoreGauge';
import SensorCard from '../components/dashboard/SensorCard';
import SensorLineChart from '../charts/SensorLineChart';
import { api } from '../services/api';
import { HEALTH_STATUS, DETECTION_STATUS, timeAgo, formatTime } from '../utils/status';
import { sensorStatus, trendBetween, formatValue, SENSOR_META } from '../utils/sensorHelpers';

const SENSOR_ICONS = { ph: Droplets, turbidity: Waves, temperature: Thermometer, dissolvedOxygen: Gauge, ecTds: Zap, waterLevel: ArrowUpDown };

export default function PondDetails() {
  const { id } = useParams();
  const [pond, setPond] = useState(null);
  const [readings, setReadings] = useState([]);
  const [detections, setDetections] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const [p, r, d] = await Promise.all([
        api.getPond(id),
        api.getPondSensors(id),
        api.getCameraDetections(id),
      ]);
      setPond(p);
      setReadings(r);
      setDetections(d);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 12000);
    return () => clearInterval(t);
  }, [id]);

  if (error) return <p className="text-crimson-600">{error}</p>;
  if (!pond) return <p className="text-ink-faint">Loading pond details…</p>;

  const latest = readings[readings.length - 1] || {};
  const prev = readings[readings.length - 2] || {};
  const chartData = readings.slice(-20).map((r) => ({ label: formatTime(r.timestamp).slice(0, 5), ...r }));
  const cfg = HEALTH_STATUS[pond.status] || HEALTH_STATUS.AT_RISK;

  return (
    <div>
      <Link to="/ponds" className="inline-flex items-center gap-1.5 text-sm text-ink-faint hover:text-ink mb-4">
        <ArrowLeft size={15} /> Back to Ponds
      </Link>

      <PageHeader
        eyebrow={pond.pondId}
        title={pond.name}
        subtitle={`${pond.location} · ${pond.district}, ${pond.state}`}
        actions={<StatusBadge map={HEALTH_STATUS} value={pond.status} />}
      />

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <Card className="flex flex-col items-center justify-center">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Pond Health Score</p>
          <HealthScoreGauge score={pond.healthScore} status={pond.status} />
          <p className="text-xs text-ink-faint mt-3 text-center">Prototype scoring model — not an official environmental standard.</p>
        </Card>

        <Card className="lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Device Status</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 rounded-lg bg-paper p-3">
              <Cpu size={18} className={pond.device?.esp32 === 'ONLINE' ? 'text-teal-600' : 'text-crimson-500'} />
              <div>
                <p className="text-xs text-ink-faint">ESP32</p>
                <p className="text-sm font-semibold text-ink">{pond.device?.esp32 || 'OFFLINE'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-paper p-3">
              <Gauge size={18} className="text-teal-600" />
              <div>
                <p className="text-xs text-ink-faint">Sensors</p>
                <p className="text-sm font-semibold text-ink">{pond.device?.sensorsOnline}/{pond.device?.sensorsTotal} Online</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-paper p-3">
              <Camera size={18} className={pond.device?.camera === 'ONLINE' ? 'text-teal-600' : 'text-crimson-500'} />
              <div>
                <p className="text-xs text-ink-faint">Camera</p>
                <p className="text-sm font-semibold text-ink">{pond.device?.camera || 'OFFLINE'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-paper p-3">
              <Wifi size={18} className="text-teal-600" />
              <div>
                <p className="text-xs text-ink-faint">Connectivity</p>
                <p className="text-sm font-semibold text-ink">{pond.device?.connectivity || 'NONE'}</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-ink-faint mt-3">Last sync: <span className="data-mono">{pond.device?.lastSync || '--'}</span></p>
        </Card>
      </div>

      <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Sensor Readings</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {Object.entries(SENSOR_META).map(([key, meta]) => (
          <SensorCard
            key={key}
            label={meta.label}
            value={formatValue(key, latest[key])}
            unit={meta.unit}
            status={sensorStatus(key, latest[key])}
            trend={trendBetween(prev[key], latest[key], key)}
            lastUpdated={latest.timestamp ? timeAgo(latest.timestamp) : '--'}
            icon={SENSOR_ICONS[key]}
          />
        ))}
      </div>

      <Card className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Turbidity Trend (last {chartData.length} readings)</p>
        <SensorLineChart data={chartData} dataKey="turbidity" color="#C1622B" unit="NTU" />
      </Card>

      <Card padded={false}>
        <div className="px-5 pt-5">
          <p className="font-display font-semibold text-ink">Recent AI Camera Detections</p>
        </div>
        <div className="divide-y divide-line mt-3">
          {detections.slice(0, 5).map((d) => (
            <div key={d.id} className="px-5 py-3 flex items-center justify-between">
              <div>
                <p className="text-sm text-ink capitalize">{d.type.replace(/_/g, ' ')}</p>
                <p className="text-xs text-ink-faint">{d.location} · confidence {Math.round(d.confidence * 100)}%</p>
              </div>
              <div className="text-right">
                <StatusBadge map={DETECTION_STATUS} value={d.status} size="sm" />
                <p className="text-[11px] text-ink-faint mt-1">{timeAgo(d.timestamp)}</p>
              </div>
            </div>
          ))}
          {detections.length === 0 && <p className="text-sm text-ink-faint px-5 py-6 text-center">No AI camera detections for this pond yet.</p>}
        </div>
      </Card>
    </div>
  );
}
