import { Radio } from 'lucide-react';
import { useDemoMode } from '../../context/DemoModeContext';

export default function DemoModeBadge({ onClick }) {
  const { running, loading } = useDemoMode();
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
        running
          ? 'border-teal-600/30 bg-teal-100 text-teal-700'
          : 'border-line bg-paper text-ink-faint hover:text-ink'
      }`}
      title="Demo Mode simulates sensor + AI camera data. No physical hardware is connected."
    >
      <Radio size={13} className={running ? 'animate-pulse' : ''} />
      {loading ? 'Updating…' : running ? 'DEMO MODE: LIVE' : 'DEMO MODE: OFF'}
    </button>
  );
}
