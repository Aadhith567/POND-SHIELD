import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Waves, Activity, Camera, BellRing, ShieldAlert,
  ClipboardCheck, LineChart, FileText, Settings, ShieldCheck, X,
} from 'lucide-react';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/ponds', label: 'Ponds', icon: Waves },
  { to: '/live-monitoring', label: 'Live Monitoring', icon: Activity },
  { to: '/ai-camera', label: 'AI Camera', icon: Camera },
  { to: '/alerts', label: 'Alerts', icon: BellRing },
  { to: '/incidents', label: 'Incidents', icon: ShieldAlert },
  { to: '/actions', label: 'Actions', icon: ClipboardCheck },
  { to: '/analytics', label: 'Analytics', icon: LineChart },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-teal-950/50 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed z-50 inset-y-0 left-0 w-64 shrink-0 bg-teal-950 text-teal-50 flex flex-col
        transform transition-transform lg:static lg:translate-x-0
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-teal-600 text-white">
              <ShieldCheck size={19} />
            </div>
            <div>
              <p className="font-display font-semibold leading-tight text-white">POND-SHIELD</p>
              <p className="text-[10px] uppercase tracking-wider text-teal-300">Water Body Protection</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-teal-300 hover:text-white">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-teal-200/80 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <p className="text-[11px] text-teal-300/70 leading-relaxed">
            Prototype build for demonstration. Sensor &amp; camera data shown may be simulated.
          </p>
        </div>
      </aside>
    </>
  );
}
