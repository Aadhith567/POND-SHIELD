import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Camera, Cpu } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import AddPondModal from '../components/ponds/AddPondModal';
import { api } from '../services/api';
import { HEALTH_STATUS, timeAgo } from '../utils/status';

export default function Ponds() {
  const [ponds, setPonds] = useState([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    const data = await api.getPonds();
    setPonds(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return ponds.filter((p) => {
      const matchesQuery = `${p.name} ${p.pondId} ${p.district} ${p.location}`.toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [ponds, query, statusFilter]);

  return (
    <div>
      <PageHeader
        eyebrow="Pond Management"
        title="Registered Ponds"
        subtitle="All ponds registered on the monitoring network with live status."
        actions={
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
          >
            <Plus size={16} /> Add Pond
          </button>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, ID, district, or location…"
            className="w-full rounded-lg border border-line bg-surface pl-9 pr-3 py-2.5 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30 focus:border-teal-600"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30"
        >
          <option value="ALL">All statuses</option>
          <option value="HEALTHY">Healthy</option>
          <option value="AT_RISK">At Risk</option>
          <option value="CRITICAL">Critical</option>
        </select>
      </div>

      <Card padded={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-faint">
                <th className="px-5 py-3 font-semibold">Pond</th>
                <th className="px-5 py-3 font-semibold">Location</th>
                <th className="px-5 py-3 font-semibold">Health Score</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Devices</th>
                <th className="px-5 py-3 font-semibold">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((p) => {
                const cfg = HEALTH_STATUS[p.status] || HEALTH_STATUS.AT_RISK;
                return (
                  <tr key={p.pondId} className="hover:bg-paper transition-colors">
                    <td className="px-5 py-3.5">
                      <Link to={`/ponds/${p.pondId}`} className="block">
                        <p className="font-medium text-ink hover:text-teal-700">{p.name}</p>
                        <p className="text-xs text-ink-faint data-mono">{p.pondId}</p>
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-ink-soft">
                      <p>{p.location}</p>
                      <p className="text-xs text-ink-faint">{p.district}, {p.state}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`font-display data-mono text-base font-semibold ${cfg.text}`}>{p.healthScore}</span>
                      <span className="text-xs text-ink-faint"> /100</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge map={HEALTH_STATUS} value={p.status} size="sm" />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3 text-xs text-ink-faint">
                        <span className="inline-flex items-center gap-1">
                          <Cpu size={13} className={p.device?.esp32 === 'ONLINE' ? 'text-teal-600' : 'text-crimson-500'} />
                          {p.device?.sensorsOnline}/{p.device?.sensorsTotal}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Camera size={13} className={p.device?.camera === 'ONLINE' ? 'text-teal-600' : 'text-crimson-500'} />
                          {p.device?.camera === 'ONLINE' ? 'Online' : 'Offline'}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-faint">{timeAgo(p.updatedAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!loading && filtered.length === 0 && (
            <p className="text-sm text-ink-faint text-center py-10">No ponds match your search.</p>
          )}
        </div>
      </Card>

      <AddPondModal open={modalOpen} onClose={() => setModalOpen(false)} onCreated={(p) => setPonds((prev) => [...prev, p])} />
    </div>
  );
}
