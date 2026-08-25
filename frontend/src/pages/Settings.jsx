import { useState } from 'react';
import { Radio, Cpu, Camera, Info, Copy, Check } from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import { useDemoMode } from '../context/DemoModeContext';
import { useAuth } from '../context/AuthContext';

function CodeBlock({ children }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <div className="relative rounded-lg bg-teal-950 text-teal-100 p-3 text-xs data-mono overflow-x-auto">
      <button onClick={copy} className="absolute top-2 right-2 text-teal-300 hover:text-white">
        {copied ? <Check size={13} /> : <Copy size={13} />}
      </button>
      <pre className="whitespace-pre-wrap pr-6">{children}</pre>
    </div>
  );
}

export default function Settings() {
  const { running, start, stop, loading } = useDemoMode();
  const { user } = useAuth();

  return (
    <div>
      <PageHeader eyebrow="Settings" title="System Settings" subtitle="Demo Mode, account details, and future hardware / AI integration reference." />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Radio size={16} className="text-teal-700" />
            <p className="font-display font-semibold text-ink">Demo Mode</p>
          </div>
          <p className="text-sm text-ink-faint mb-4">
            When enabled, the backend continuously generates simulated sensor readings and occasional AI camera
            detections for every registered pond, running them through the real anomaly detection, correlation and
            alerting pipeline every 15 seconds.
          </p>
          <button
            onClick={running ? stop : start}
            disabled={loading}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              running ? 'bg-crimson-100 text-crimson-700 hover:bg-crimson-100/80' : 'bg-teal-700 text-white hover:bg-teal-800'
            }`}
          >
            <Radio size={14} className={running ? 'animate-pulse' : ''} />
            {running ? 'Turn Demo Mode Off' : 'Turn Demo Mode On'}
          </button>
        </Card>

        <Card>
          <p className="font-display font-semibold text-ink mb-3">Account</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink-faint">Name</span><span className="text-ink font-medium">{user?.name}</span></div>
            <div className="flex justify-between"><span className="text-ink-faint">Email</span><span className="text-ink font-medium">{user?.email}</span></div>
            <div className="flex justify-between"><span className="text-ink-faint">Role</span><span className="text-ink font-medium">{user?.role}</span></div>
          </div>
        </Card>
      </div>

      <div className="rounded-xl2 border border-teal-200 bg-teal-50 px-4 py-3 my-6 flex items-start gap-2 text-xs text-teal-800">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>Everything below is reference documentation for connecting real hardware later — no physical devices are connected in this prototype.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Cpu size={16} className="text-teal-700" />
            <p className="font-display font-semibold text-ink">Connecting a Real ESP32</p>
          </div>
          <p className="text-sm text-ink-faint mb-3">
            Point your ESP32 firmware at the sensor-data ingestion endpoint below. Every request runs through the same
            anomaly detection → correlation → alert pipeline Demo Mode uses.
          </p>
          <CodeBlock>{`POST /api/iot/sensor-data
Content-Type: application/json

{
  "pondId": "PND-001",
  "deviceId": "ESP32-001",
  "timestamp": "2026-08-19T10:32:00.000Z",
  "ph": 7.2,
  "turbidity": 15,
  "temperature": 28.4,
  "dissolvedOxygen": 6.8,
  "ecTds": 420,
  "waterLevel": 2.8
}`}</CodeBlock>
        </Card>

        <Card>
          <div className="flex items-center gap-2 mb-3">
            <Camera size={16} className="text-teal-700" />
            <p className="font-display font-semibold text-ink">Connecting a Real AI Camera</p>
          </div>
          <p className="text-sm text-ink-faint mb-3">
            An outdoor AI camera / ESP32-CAM / CCTV feed posts detections here. The laptop-webcam prototype on the
            AI Camera page calls this exact endpoint, so no backend changes are needed when real hardware arrives.
          </p>
          <CodeBlock>{`POST /api/ai/detection
Content-Type: application/json

{
  "pondId": "PND-001",
  "cameraId": "CAM-001",
  "type": "garbage_dumping",
  "confidence": 0.94,
  "timestamp": "2026-08-19T10:32:00.000Z",
  "imageUrl": "..."
}`}</CodeBlock>
        </Card>
      </div>
    </div>
  );
}
