import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Waves, ShieldCheck, ShieldAlert, AlertTriangle, BellRing, MapPin } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import KpiCard from '../components/dashboard/KpiCard';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import { api } from '../services/api';
import { HEALTH_STATUS, SEVERITY, INCIDENT_STATUS, timeAgo } from '../utils/status';
import { useAuth } from '../context/AuthContext';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good Morning';
  if (h < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const [ponds, setPonds] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [detections, setDetections] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    const [p, a, d, i] = await Promise.all([
      api.getPonds(),
      api.getAlerts(),
      api.getCameraDetections(),
      api.getIncidents(),
    ]);
    setPonds(p);
    setAlerts(a);
    setDetections(d.slice(0, 4));
    setIncidents(i.slice(0, 4));
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    const id = setInterval(loadAll, 12000);
    return () => clearInterval(id);
  }, []);

  const healthy = ponds.filter((p) => p.status === 'HEALTHY').length;
  const atRisk = ponds.filter((p) => p.status === 'AT_RISK').length;
  const critical = ponds.filter((p) => p.status === 'CRITICAL').length;
  const activeAlerts = alerts.filter((a) => a.status !== 'RESOLVED').length;

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title={`${greeting()}, ${user?.name?.split(' ')[0] || 'Authority'}`}
        subtitle="Live status across every monitored pond in your network."
      />

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        <KpiCard label="Total Ponds" value={ponds.length || '--'} icon={Waves} accent="teal" />
        <KpiCard label="Healthy" value={healthy} sub={`${ponds.length ? Math.round((healthy / ponds.length) * 100) : 0}% of network`} icon={ShieldCheck} accent="teal" />
        <KpiCard label="At Risk" value={atRisk} icon={AlertTriangle} accent="amber" />
        <KpiCard label="Critical" value={critical} icon={ShieldAlert} accent="crimson" />
        <KpiCard label="Active Alerts" value={activeAlerts} icon={BellRing} accent="clay" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2" padded={false}>
          <div className="flex items-center justify-between px-5 pt-5">
            <div>
              <h2 className="font-display font-semibold text-ink">Pond Health Overview</h2>
              <p className="text-xs text-ink-faint mt-0.5">Simulated map view — geo markers by district</p>
            </div>
            <Link to="/ponds" className="text-xs font-semibold text-teal-700 hover:underline">View all →</Link>
          </div>
          <div className="p-5">
            <div className="relative rounded-xl border border-line bg-teal-50/60 p-4 overflow-hidden" style={{ minHeight: 260 }}>
              <div
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage: 'linear-gradient(#DDE5E1 1px, transparent 1px), linear-gradient(90deg, #DDE5E1 1px, transparent 1px)',
                  backgroundSize: '32px 32px',
                }}
              />
              <div className="relative grid grid-cols-2 sm:grid-cols-3 gap-3">
                {ponds.map((p) => {
                  const cfg = HEALTH_STATUS[p.status] || HEALTH_STATUS.AT_RISK;
                  return (
                    <Link
                      key={p.pondId}
                      to={`/ponds/${p.pondId}`}
                      className="rounded-lg bg-surface border border-line p-3 hover:shadow-panel hover:-translate-y-0.5 transition-all"
                    >
                      <div className="flex items-center gap-1.5 text-ink-faint">
                        <MapPin size={12} />
                        <span className="text-[11px] data-mono">{p.pondId}</span>
                      </div>
                      <p className="text-sm font-medium text-ink mt-1 truncate">{p.name}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="data-mono text-lg font-semibold text-ink">{p.healthScore}</span>
                        <span className={`h-2.5 w-2.5 rounded-full ${cfg.dot}`} />
                      </div>
                    </Link>
                  );
                })}
                {!loading && ponds.length === 0 && (
                  <p className="text-sm text-ink-faint col-span-full text-center py-8">No ponds registered yet.</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 mt-4">
              {Object.entries(HEALTH_STATUS).map(([key, cfg]) => (
                <div key={key} className={`rounded-lg ${cfg.bg} p-3`}>
                  <p className={`text-xs font-semibold ${cfg.text}`}>{cfg.label}</p>
                  <p className={`font-display text-xl font-semibold mt-1 ${cfg.text}`}>
                    {key === 'HEALTHY' ? healthy : key === 'AT_RISK' ? atRisk : critical}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card padded={false}>
          <div className="px-5 pt-5 flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink">Recent Alerts</h2>
            <Link to="/alerts" className="text-xs font-semibold text-teal-700 hover:underline">View all →</Link>
          </div>
          <div className="divide-y divide-line mt-3">
            {alerts.slice(0, 5).map((a) => {
              const cfg = SEVERITY[a.severity] || SEVERITY.LOW;
              return (
                <div key={a.id} className="px-5 py-3">
                  <div className="flex items-center justify-between">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${cfg.bg} ${cfg.text}`}>{cfg.label.toUpperCase()}</span>
                    <span className="text-[11px] text-ink-faint">{timeAgo(a.timestamp)}</span>
                  </div>
                  <p className="text-sm text-ink mt-1">{a.type}</p>
                  <p className="text-xs text-ink-faint">{a.pondName} · {a.pondId}</p>
                </div>
              );
            })}
            {alerts.length === 0 && <p className="text-sm text-ink-faint px-5 py-6 text-center">No alerts yet.</p>}
          </div>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card padded={false}>
          <div className="px-5 pt-5 flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink">AI Camera Events</h2>
            <Link to="/ai-camera" className="text-xs font-semibold text-teal-700 hover:underline">View all →</Link>
          </div>
          <div className="divide-y divide-line mt-3">
            {detections.map((d) => (
              <div key={d.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm text-ink capitalize">{d.type.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-ink-faint">{d.pondId} · confidence {Math.round(d.confidence * 100)}%</p>
                </div>
                <span className="text-[11px] text-ink-faint">{timeAgo(d.timestamp)}</span>
              </div>
            ))}
            {detections.length === 0 && <p className="text-sm text-ink-faint px-5 py-6 text-center">No detections logged yet.</p>}
          </div>
        </Card>

        <Card padded={false}>
          <div className="px-5 pt-5 flex items-center justify-between">
            <h2 className="font-display font-semibold text-ink">Recent Incidents</h2>
            <Link to="/incidents" className="text-xs font-semibold text-teal-700 hover:underline">View all →</Link>
          </div>
          <div className="divide-y divide-line mt-3">
            {incidents.map((i) => (
              <Link key={i.id} to="/incidents" className="px-5 py-3 flex items-center justify-between hover:bg-paper transition-colors">
                <div>
                  <p className="text-sm text-ink data-mono">{i.id}</p>
                  <p className="text-xs text-ink-faint">{i.type} · {i.pondId}</p>
                </div>
                <StatusBadge map={INCIDENT_STATUS} value={i.status} size="sm" />
              </Link>
            ))}
            {incidents.length === 0 && <p className="text-sm text-ink-faint px-5 py-6 text-center">No incidents recorded yet.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
