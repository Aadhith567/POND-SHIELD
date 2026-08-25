import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import IncidentDrawer from '../components/incidents/IncidentDrawer';
import { api } from '../services/api';
import { SEVERITY, INCIDENT_STATUS, formatDateTime } from '../utils/status';

export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [activeId, setActiveId] = useState(null);

  async function load() {
    const data = await api.getIncidents(statusFilter ? { status: statusFilter } : {});
    setIncidents(data);
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  return (
    <div>
      <PageHeader
        eyebrow="Incidents & Evidence"
        title="Confirmed Pollution Incidents"
        subtitle="Every high or critical correlation result becomes a trackable incident with evidence."
        actions={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30"
          >
            <option value="">All statuses</option>
            {Object.keys(INCIDENT_STATUS).map((s) => <option key={s} value={s}>{INCIDENT_STATUS[s].label}</option>)}
          </select>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {incidents.map((i) => (
          <button
            key={i.id}
            onClick={() => setActiveId(i.id)}
            className="text-left rounded-xl2 border border-line bg-surface p-4 shadow-panel hover:-translate-y-0.5 hover:shadow-lg transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="data-mono text-xs text-ink-faint">{i.id}</span>
              <StatusBadge map={SEVERITY} value={i.severity} size="sm" />
            </div>
            <p className="text-sm font-semibold text-ink">{i.type}</p>
            <p className="text-xs text-ink-faint mt-0.5">{i.pondId} · {i.location}</p>
            <div className="flex items-center justify-between mt-3">
              <StatusBadge map={INCIDENT_STATUS} value={i.status} size="sm" />
              <span className="text-[11px] text-ink-faint">{formatDateTime(i.timestamp)}</span>
            </div>
          </button>
        ))}
      </div>

      {incidents.length === 0 && (
        <Card>
          <EmptyState icon={ShieldAlert} title="No incidents" subtitle="Confirmed pollution events will appear here once correlated." />
        </Card>
      )}

      <IncidentDrawer
        incidentId={activeId}
        open={Boolean(activeId)}
        onClose={() => setActiveId(null)}
        onChanged={load}
      />
    </div>
  );
}
