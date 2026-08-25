import { useEffect, useState } from 'react';
import { Image as ImageIcon, MapPin, ShieldCheck } from 'lucide-react';
import Modal from '../common/Modal';
import StatusBadge from '../common/StatusBadge';
import { api } from '../../services/api';
import { SEVERITY, INCIDENT_STATUS, formatDateTime } from '../../utils/status';

const STATUS_FLOW = ['OPEN', 'VERIFIED', 'INSPECTION_STARTED', 'ACTION_TAKEN', 'RESOLVED'];
const STATUS_ACTION_LABEL = {
  OPEN: 'Verify Incident',
  VERIFIED: 'Start Inspection',
  INSPECTION_STARTED: 'Mark Action Taken',
  ACTION_TAKEN: 'Mark Resolved',
};

export default function IncidentDrawer({ incidentId, open, onClose, onChanged }) {
  const [incident, setIncident] = useState(null);
  const [actionForm, setActionForm] = useState({ actionType: 'Waste Removal', assignedTo: '', description: '', remarks: '' });
  const [saving, setSaving] = useState(false);

  async function load() {
    if (!incidentId) return;
    const data = await api.getIncident(incidentId);
    setIncident(data);
  }

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, incidentId]);

  async function advanceStatus() {
    const idx = STATUS_FLOW.indexOf(incident.status);
    const next = STATUS_FLOW[Math.min(idx + 1, STATUS_FLOW.length - 1)];
    setSaving(true);
    try {
      const updated = await api.updateIncident(incident.id, { status: next });
      setIncident((prev) => ({ ...prev, ...updated }));
      onChanged?.();
    } finally {
      setSaving(false);
    }
  }

  async function submitAction(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createAction({ incidentId: incident.id, ...actionForm, status: 'COMPLETED' });
      setActionForm({ actionType: 'Waste Removal', assignedTo: '', description: '', remarks: '' });
      await load();
      onChanged?.();
    } finally {
      setSaving(false);
    }
  }

  if (!open || !incident) return null;

  const inputCls = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30';

  return (
    <Modal open={open} onClose={onClose} title={incident.id} width="max-w-3xl">
      <div className="flex items-center gap-2 mb-4">
        <StatusBadge map={SEVERITY} value={incident.severity} />
        <StatusBadge map={INCIDENT_STATUS} value={incident.status} />
        <span className="text-xs text-ink-faint ml-auto">{formatDateTime(incident.timestamp)}</span>
      </div>

      <div className="grid sm:grid-cols-2 gap-4 mb-5">
        <div className="rounded-lg bg-paper p-3">
          <p className="text-xs text-ink-faint">Pond</p>
          <p className="text-sm font-medium text-ink">{incident.pondId}</p>
        </div>
        <div className="rounded-lg bg-paper p-3">
          <p className="text-xs text-ink-faint flex items-center gap-1"><MapPin size={11} /> Location</p>
          <p className="text-sm font-medium text-ink">{incident.location}</p>
        </div>
        <div className="rounded-lg bg-paper p-3">
          <p className="text-xs text-ink-faint">Type</p>
          <p className="text-sm font-medium text-ink">{incident.type}</p>
        </div>
        <div className="rounded-lg bg-paper p-3">
          <p className="text-xs text-ink-faint">Assigned Authority</p>
          <p className="text-sm font-medium text-ink">{incident.assignedAuthority}</p>
        </div>
      </div>

      {incident.cameraEvidence && (
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-2">Evidence</p>
          <div className="rounded-xl2 border border-line overflow-hidden">
            <div className="aspect-video bg-teal-950 flex items-center justify-center">
              {incident.cameraEvidence.imageUrl?.startsWith('data:') ? (
                <img src={incident.cameraEvidence.imageUrl} alt="incident evidence" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon size={32} className="text-teal-700/50" />
              )}
            </div>
            <div className="p-3 text-xs text-ink-soft flex items-center justify-between">
              <span className="capitalize">{incident.cameraEvidence.type?.replace(/_/g, ' ')}</span>
              <span>Confidence: {Math.round((incident.cameraEvidence.confidence || 0) * 100)}%</span>
            </div>
          </div>
        </div>
      )}

      {incident.sensorEvidence && (
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-2">Sensor Evidence</p>
          <div className="grid grid-cols-3 gap-3">
            {Object.entries(incident.sensorEvidence).map(([key, [before, after]]) => (
              <div key={key} className="rounded-lg bg-paper p-3 text-center">
                <p className="text-[11px] text-ink-faint capitalize">{key}</p>
                <p className="text-sm font-semibold text-ink data-mono">{before} → {after}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-2">Incident Timeline</p>
        <div className="space-y-3">
          {(incident.timeline || []).map((t, idx) => (
            <div key={idx} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span className="h-2 w-2 rounded-full bg-teal-600 mt-1.5" />
                {idx < incident.timeline.length - 1 && <span className="w-px flex-1 bg-line" />}
              </div>
              <div className="pb-3">
                <p className="text-sm text-ink">{t.label}</p>
                <p className="text-xs text-ink-faint">{t.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {incident.status !== 'RESOLVED' && (
        <button
          onClick={advanceStatus}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 mb-6 disabled:opacity-60"
        >
          <ShieldCheck size={15} /> {STATUS_ACTION_LABEL[incident.status] || 'Advance Status'}
        </button>
      )}

      <div className="border-t border-line pt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Record Corrective Action</p>
        <form onSubmit={submitAction} className="grid sm:grid-cols-2 gap-3">
          <select className={inputCls} value={actionForm.actionType} onChange={(e) => setActionForm((f) => ({ ...f, actionType: e.target.value }))}>
            <option>Waste Removal</option>
            <option>Field Inspection</option>
            <option>Community Notice</option>
            <option>Legal Notice</option>
            <option>Desilting</option>
          </select>
          <input required placeholder="Assigned to" className={inputCls} value={actionForm.assignedTo} onChange={(e) => setActionForm((f) => ({ ...f, assignedTo: e.target.value }))} />
          <textarea
            required
            placeholder="Description, e.g. Inspection completed. Waste removed from northern pond boundary."
            className={`${inputCls} sm:col-span-2`}
            rows={2}
            value={actionForm.description}
            onChange={(e) => setActionForm((f) => ({ ...f, description: e.target.value }))}
          />
          <input placeholder="Remarks (optional)" className={`${inputCls} sm:col-span-2`} value={actionForm.remarks} onChange={(e) => setActionForm((f) => ({ ...f, remarks: e.target.value }))} />
          <button type="submit" disabled={saving} className="sm:col-span-2 rounded-lg bg-clay-600 px-4 py-2 text-sm font-medium text-white hover:bg-clay-700 disabled:opacity-60">
            {saving ? 'Saving…' : 'Add Action'}
          </button>
        </form>

        {incident.actions?.length > 0 && (
          <div className="mt-4 space-y-2">
            {incident.actions.map((a) => (
              <div key={a.id} className="rounded-lg bg-paper p-3 text-sm">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-ink">{a.actionType}</p>
                  <span className="text-xs text-ink-faint">{a.date}</span>
                </div>
                <p className="text-xs text-ink-soft mt-1">{a.description}</p>
                {a.remarks && <p className="text-xs text-ink-faint mt-0.5">Remarks: {a.remarks}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
