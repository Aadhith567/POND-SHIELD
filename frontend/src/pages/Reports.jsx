import { useEffect, useState } from 'react';
import { FileText, Download } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import { api } from '../services/api';
import { formatDateTime } from '../utils/status';

const REPORT_TYPES = ['Pond Health Report', 'Pollution Incident Report', 'Sensor Monitoring Report', 'Authority Action Report'];

export default function Reports() {
  const [ponds, setPonds] = useState([]);
  const [pondId, setPondId] = useState('');
  const [reportType, setReportType] = useState(REPORT_TYPES[0]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getPonds().then(setPonds);
  }, []);

  async function generate() {
    setLoading(true);
    try {
      const data = await api.getReport({ pondId, type: reportType });
      setReport(data);
    } finally {
      setLoading(false);
    }
  }

  function printReport() {
    window.print();
  }

  const selectCls = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30';

  return (
    <div>
      <PageHeader eyebrow="Reports" title="Generate Reports" subtitle="Export a printable summary combining health scores, sensor data, incidents and actions." />

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-3">Report Parameters</p>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-ink-faint mb-1">Pond</label>
              <select className={selectCls} value={pondId} onChange={(e) => setPondId(e.target.value)}>
                <option value="">All Ponds</option>
                {ponds.map((p) => <option key={p.pondId} value={p.pondId}>{p.name} ({p.pondId})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-ink-faint mb-1">Report Type</label>
              <select className={selectCls} value={reportType} onChange={(e) => setReportType(e.target.value)}>
                {REPORT_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-ink-faint mb-1">From</label>
                <input type="date" className={selectCls} value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-ink-faint mb-1">To</label>
                <input type="date" className={selectCls} value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </div>
            <button
              onClick={generate}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
            >
              <FileText size={15} /> {loading ? 'Generating…' : 'Generate Report'}
            </button>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          {!report ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FileText size={32} className="text-ink-faint mb-2" />
              <p className="text-sm text-ink-faint">Set your parameters and generate a report to preview it here.</p>
            </div>
          ) : (
            <div id="report-preview">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="font-display text-lg font-semibold text-ink">{report.reportType}</p>
                  <p className="text-xs text-ink-faint">Generated {formatDateTime(report.generatedAt)}</p>
                </div>
                <button onClick={printReport} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft hover:bg-paper print:hidden">
                  <Download size={13} /> Print / Save PDF
                </button>
              </div>

              {report.pond && (
                <div className="rounded-lg bg-paper p-4 mb-4">
                  <p className="text-sm font-semibold text-ink">{report.pond.name} ({report.pond.pondId})</p>
                  <p className="text-xs text-ink-faint">{report.pond.location} · {report.pond.district}, {report.pond.state}</p>
                  <p className="text-xs text-ink-faint mt-1">Health Score: <span className="font-semibold text-ink">{report.pond.healthScore}/100</span> · Status: {report.pond.status}</p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div className="rounded-lg bg-paper p-4">
                  <p className="text-xs font-semibold text-ink-faint mb-2">Sensor Summary</p>
                  <p className="text-sm text-ink">Readings analyzed: <strong>{report.sensorSummary.readingCount}</strong></p>
                  {report.sensorSummary.latest && (
                    <p className="text-xs text-ink-faint mt-1">
                      Latest — pH {report.sensorSummary.latest.ph}, Turbidity {report.sensorSummary.latest.turbidity} NTU,
                      DO {report.sensorSummary.latest.dissolvedOxygen} mg/L
                    </p>
                  )}
                </div>
                <div className="rounded-lg bg-paper p-4">
                  <p className="text-xs font-semibold text-ink-faint mb-2">Incidents &amp; Actions</p>
                  <p className="text-sm text-ink">{report.incidents.length} incident(s) · {report.actions.length} action(s) recorded</p>
                </div>
              </div>

              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-2">Incidents</p>
              <div className="space-y-2 mb-4">
                {report.incidents.map((i) => (
                  <div key={i.id} className="rounded-lg border border-line p-3 text-sm flex items-center justify-between">
                    <div>
                      <p className="font-medium text-ink data-mono text-xs">{i.id}</p>
                      <p className="text-ink-soft">{i.type} · {i.pondId}</p>
                    </div>
                    <span className="text-xs text-ink-faint">{i.status}</span>
                  </div>
                ))}
                {report.incidents.length === 0 && <p className="text-xs text-ink-faint">No incidents in scope.</p>}
              </div>

              <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint mb-2">Final Status</p>
              <p className="text-sm text-ink-soft">
                {report.incidents.every((i) => i.status === 'RESOLVED') && report.incidents.length > 0
                  ? 'All incidents in this report have been resolved.'
                  : report.incidents.length === 0
                  ? 'No open concerns for the selected scope.'
                  : 'One or more incidents remain open or under action.'}
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
