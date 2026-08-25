import { useEffect, useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import EmptyState from '../components/common/EmptyState';
import IncidentDrawer from '../components/incidents/IncidentDrawer';
import { api } from '../services/api';

const STATUS_STYLE = {
  PENDING: 'bg-amber-100 text-amber-700',
  IN_PROGRESS: 'bg-teal-100 text-teal-700',
  COMPLETED: 'bg-line text-ink-soft',
};

export default function Actions() {
  const [actions, setActions] = useState([]);
  const [activeIncident, setActiveIncident] = useState(null);

  async function load() {
    const data = await api.getActions();
    setActions(data.sort((a, b) => (a.date < b.date ? 1 : -1)));
  }

  useEffect(() => {
    load();
    const id = setInterval(load, 12000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Action Tracking"
        title="Corrective Actions"
        subtitle="DETECT → VERIFY → ACT → RECORD — every corrective step taken by authorities, tied back to its incident."
      />

      <Card padded={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-faint">
                <th className="px-5 py-3 font-semibold">Incident</th>
                <th className="px-5 py-3 font-semibold">Action Type</th>
                <th className="px-5 py-3 font-semibold">Assigned To</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {actions.map((a) => (
                <tr key={a.id} className="hover:bg-paper transition-colors cursor-pointer" onClick={() => setActiveIncident(a.incidentId)}>
                  <td className="px-5 py-3.5 data-mono text-xs text-teal-700 font-medium">{a.incidentId}</td>
                  <td className="px-5 py-3.5 text-ink">{a.actionType}</td>
                  <td className="px-5 py-3.5 text-ink-soft">{a.assignedTo}</td>
                  <td className="px-5 py-3.5 text-xs text-ink-faint">{a.date}</td>
                  <td className="px-5 py-3.5 text-ink-soft max-w-xs truncate">{a.description}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLE[a.status] || STATUS_STYLE.PENDING}`}>
                      {a.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {actions.length === 0 && (
            <EmptyState icon={ClipboardCheck} title="No actions recorded yet" subtitle="Open an incident and add a corrective action to see it tracked here." />
          )}
        </div>
      </Card>

      <IncidentDrawer
        incidentId={activeIncident}
        open={Boolean(activeIncident)}
        onClose={() => setActiveIncident(null)}
        onChanged={load}
      />
    </div>
  );
}
