import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, LogOut } from 'lucide-react';
import Sidebar from './Sidebar';
import NotificationBell from './NotificationBell';
import DemoModeBadge from '../components/common/DemoModeBadge';
import { useAuth } from '../context/AuthContext';
import { useDemoMode } from '../context/DemoModeContext';
import { useNavigate } from 'react-router-dom';

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { toggle } = useDemoMode();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex h-screen overflow-hidden bg-paper">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between gap-3 border-b border-line bg-surface/80 backdrop-blur px-4 sm:px-6 py-3 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-soft"
            >
              <Menu size={18} />
            </button>
            <div className="hidden sm:block">
              <p className="text-xs text-ink-faint">Authority Portal</p>
              <p className="font-display text-sm font-semibold text-ink">Tamil Nadu Pond Monitoring Network</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <DemoModeBadge onClick={toggle} />
            <NotificationBell />
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-line">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-teal-600 text-white text-xs font-semibold">
                {(user?.name || 'A').slice(0, 1)}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-ink">{user?.name || 'Authority'}</p>
                <p className="text-[11px] text-ink-faint">{user?.role || 'Admin'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink-soft hover:text-crimson-600 hover:border-crimson-200 transition-colors"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
