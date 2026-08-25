import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { api } from '../services/api';
import { SEVERITY, timeAgo } from '../utils/status';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const ref = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await api.getAlerts({ status: 'NEW' });
        if (!cancelled) setAlerts(data.slice(0, 6));
      } catch {
        /* backend may not be up yet */
      }
    }
    load();
    const id = setInterval(load, 10000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative grid h-9 w-9 place-items-center rounded-lg border border-line bg-surface text-ink-soft hover:text-ink transition-colors"
      >
        <Bell size={17} />
        {alerts.length > 0 && (
          <span className="absolute -top-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-crimson-600 text-[10px] font-semibold text-white">
            {alerts.length}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl2 border border-line bg-surface shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-line">
            <p className="font-display text-sm font-semibold text-ink">Notifications</p>
            <p className="text-xs text-ink-faint">New alerts requiring attention</p>
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-line">
            {alerts.length === 0 && (
              <p className="px-4 py-6 text-center text-sm text-ink-faint">No new alerts right now.</p>
            )}
            {alerts.map((a) => {
              const cfg = SEVERITY[a.severity] || SEVERITY.LOW;
              return (
                <div key={a.id} className="px-4 py-3 hover:bg-paper transition-colors">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${cfg.bg} ${cfg.text}`}>
                      {cfg.label.toUpperCase()}
                    </span>
                    <span className="text-[11px] text-ink-faint">{timeAgo(a.timestamp)}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink">{a.type} at {a.pondId}</p>
                  <p className="text-xs text-ink-faint">{a.pondName}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
