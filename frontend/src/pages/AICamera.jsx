import { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera, MapPin, Video, VideoOff, RefreshCw, Aperture, ScanSearch,
  AlertTriangle, CheckCircle2, Image as ImageIcon, Info,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import { api } from '../services/api';
import { DETECTION_STATUS, timeAgo } from '../utils/status';
import { LaptopWebcamProvider } from '../services/camera/LaptopWebcamProvider';
import { CAMERA_STATUS } from '../services/camera/CameraProvider';
import { tryEnableModelDetection, detectFromVideo, simulateDetection } from '../services/aiDetection';

const CAMERA_STATUS_STYLE = {
  ONLINE: 'text-teal-700 bg-teal-100',
  OFFLINE: 'text-ink-faint bg-line',
  INITIALIZING: 'text-amber-700 bg-amber-100',
  PERMISSION_DENIED: 'text-crimson-700 bg-crimson-100',
  UNAVAILABLE: 'text-crimson-700 bg-crimson-100',
};

export default function AICamera() {
  const [ponds, setPonds] = useState([]);
  const [selectedPond, setSelectedPond] = useState('');
  const [detections, setDetections] = useState([]);
  const [evidence, setEvidence] = useState([]);

  const videoRef = useRef(null);
  const providerRef = useRef(new LaptopWebcamProvider());
  const detectLoopRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState(CAMERA_STATUS.OFFLINE);
  const [cameraError, setCameraError] = useState('');
  const [detectionMode, setDetectionMode] = useState('DEMO');
  const [modelReady, setModelReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [liveDetection, setLiveDetection] = useState(null);
  const [resultBanner, setResultBanner] = useState(null);

  useEffect(() => {
    api.getPonds().then((p) => {
      setPonds(p);
      if (p.length) setSelectedPond(p[0].pondId);
    });
    return () => {
      providerRef.current.stop();
      clearInterval(detectLoopRef.current);
    };
  }, []);

  async function loadLogs() {
    if (!selectedPond) return;
    const [d, e] = await Promise.all([api.getCameraDetections(selectedPond), api.getEvidence(selectedPond)]);
    setDetections(d);
    setEvidence(e);
  }

  useEffect(() => {
    loadLogs();
    const id = setInterval(loadLogs, 10000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPond]);

  const pond = ponds.find((p) => p.pondId === selectedPond);

  const startCamera = useCallback(async () => {
    setCameraError('');
    setCameraStatus(CAMERA_STATUS.INITIALIZING);
    try {
      const status = await providerRef.current.start(videoRef.current);
      setCameraStatus(status);
    } catch (err) {
      setCameraStatus(providerRef.current.getStatus());
      setCameraError(err.message);
    }
  }, []);

  const stopCamera = useCallback(() => {
    providerRef.current.stop();
    setCameraStatus(CAMERA_STATUS.OFFLINE);
    setLiveDetection(null);
    clearInterval(detectLoopRef.current);
  }, []);

  const restartCamera = useCallback(async () => {
    stopCamera();
    await startCamera();
  }, [startCamera, stopCamera]);

  async function enableModelMode() {
    setModelLoading(true);
    const ok = await tryEnableModelDetection();
    setModelReady(ok);
    setDetectionMode(ok ? 'MODEL' : 'DEMO');
    if (!ok) {
      setCameraError('Could not load the browser AI model (offline or unsupported browser). Falling back to Demo AI Detection.');
    }
    setModelLoading(false);
  }

  async function processDetection(result) {
    if (!result || !selectedPond) return;
    const frame = providerRef.current.captureFrame(videoRef.current);
    setLiveDetection({ ...result, timestamp: new Date().toISOString() });

    const payload = {
      pondId: selectedPond,
      cameraId: 'CAM-DEMO-001',
      type: result.object === 'garbage' || result.object === 'bag' ? 'garbage_dumping' : 'floating_waste',
      confidence: result.confidence,
      location: pond?.location,
      imageUrl: frame || undefined,
      image: frame || undefined,
      source: 'LAPTOP_WEBCAM',
    };

    try {
      const res = await api.postDetection(payload);
      await loadLogs();
      if (res.alert) {
        setResultBanner({
          risk: res.correlation?.risk || res.alert.severity,
          message: res.incident
            ? `Pollution event detected at ${selectedPond} - incident ${res.incident.id} created.`
            : `Alert generated at ${selectedPond}: ${res.alert.type}.`,
        });
      } else {
        setResultBanner({ risk: 'LOW', message: 'Detection logged. Sensor readings did not cross the correlation threshold yet.' });
      }
    } catch (err) {
      setCameraError(err.message);
    }
  }

  function handleSimulateDetection() {
    processDetection(simulateDetection());
  }

  async function handleTestDetection() {
    if (detectionMode !== 'MODEL' || !modelReady) return handleSimulateDetection();
    const result = await detectFromVideo(videoRef.current);
    if (result) processDetection(result);
    else setResultBanner({ risk: 'LOW', message: 'No waste-like object detected in the current frame.' });
  }

  async function handleCaptureEvidence() {
    const frame = providerRef.current.captureFrame(videoRef.current);
    if (!frame) {
      setCameraError('Start the camera before capturing evidence.');
      return;
    }
    await api.captureEvidence({
      pondId: selectedPond,
      image: frame,
      cameraId: 'CAM-DEMO-001',
      detectionType: 'manual_capture',
      location: pond?.location,
      source: 'LAPTOP_WEBCAM',
    });
    await loadLogs();
  }

  useEffect(() => {
    clearInterval(detectLoopRef.current);
    if (cameraStatus === CAMERA_STATUS.ONLINE && detectionMode === 'MODEL' && modelReady) {
      detectLoopRef.current = setInterval(async () => {
        const result = await detectFromVideo(videoRef.current).catch(() => null);
        if (result) processDetection(result);
      }, 4000);
    }
    return () => clearInterval(detectLoopRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraStatus, detectionMode, modelReady, selectedPond]);

  const selectCls = 'rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:ring-2 focus:ring-teal-600/30';
  const btnCls = 'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div>
      <PageHeader
        eyebrow="AI Camera Monitoring"
        title="Prototype Camera & Waste Detection"
        subtitle="Physical prototype demo: your laptop webcam stands in for the outdoor AI camera described in the POND-SHIELD concept."
        actions={
          <select value={selectedPond} onChange={(e) => setSelectedPond(e.target.value)} className={selectCls}>
            {ponds.map((p) => <option key={p.pondId} value={p.pondId}>{p.name} ({p.pondId})</option>)}
          </select>
        }
      />

      <div className="rounded-xl2 border border-clay-500/30 bg-clay-100 px-4 py-2.5 mb-5 flex items-start gap-2 text-xs text-clay-700">
        <Info size={14} className="mt-0.5 shrink-0" />
        <p>
          <strong>Prototype: Laptop Webcam.</strong> This stands in for the <strong>Future Deployment: Outdoor AI Camera</strong> hardware.
          Video is processed locally in your browser and is never uploaded anywhere.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <Card className="lg:col-span-2" padded={false}>
          <div className="relative aspect-video bg-teal-950 rounded-t-xl2 overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              muted
              playsInline
              className={`h-full w-full object-cover ${cameraStatus === CAMERA_STATUS.ONLINE ? 'block' : 'hidden'}`}
            />
            {cameraStatus !== CAMERA_STATUS.ONLINE && (
              <div className="flex flex-col items-center gap-2 text-teal-700/60">
                <Camera size={44} />
                <p className="text-xs text-teal-200/70">
                  {cameraStatus === CAMERA_STATUS.INITIALIZING ? 'Requesting camera access...' : 'Camera is off'}
                </p>
              </div>
            )}

            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-crimson-600 px-2.5 py-1 text-[10px] font-bold text-white">
              PROTOTYPE CAMERA - LAPTOP WEBCAM
            </span>
            <span className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${CAMERA_STATUS_STYLE[cameraStatus]}`}>
              {cameraStatus.replace('_', ' ')}
            </span>

            {liveDetection && cameraStatus === CAMERA_STATUS.ONLINE && (
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 rounded-lg border-2 border-crimson-500 bg-teal-950/85 px-3 py-2 text-center">
                <p className="text-[10px] font-bold text-crimson-400 tracking-wide">
                  {liveDetection.simulated ? 'SIMULATED AI EVENT' : 'DETECTED'}
                </p>
                <p className="text-sm font-semibold text-white capitalize">{liveDetection.label || liveDetection.object}</p>
                <p className="text-xs text-teal-200">{Math.round(liveDetection.confidence * 100)}%</p>
              </div>
            )}

            {cameraStatus === CAMERA_STATUS.ONLINE && (
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-teal-950/70 px-2.5 py-1 text-[10px] text-teal-100">
                <span className="h-1.5 w-1.5 rounded-full bg-crimson-500 animate-pulse" />
                AI STATUS: {detectionMode === 'MODEL' && modelReady ? 'DETECTION ACTIVE (MODEL)' : 'DETECTION ACTIVE (DEMO)'}
              </span>
            )}
          </div>

          <div className="p-5 flex flex-wrap items-center gap-2">
            {cameraStatus !== CAMERA_STATUS.ONLINE ? (
              <button onClick={startCamera} className={`${btnCls} bg-teal-700 text-white hover:bg-teal-800`}>
                <Video size={14} /> Start Camera
              </button>
            ) : (
              <button onClick={stopCamera} className={`${btnCls} bg-crimson-100 text-crimson-700 hover:bg-crimson-100/80`}>
                <VideoOff size={14} /> Stop Camera
              </button>
            )}
            <button onClick={restartCamera} disabled={cameraStatus === CAMERA_STATUS.OFFLINE} className={`${btnCls} border border-line text-ink-soft hover:bg-paper`}>
              <RefreshCw size={14} /> Restart
            </button>
            <button onClick={handleCaptureEvidence} disabled={cameraStatus !== CAMERA_STATUS.ONLINE} className={`${btnCls} border border-line text-ink-soft hover:bg-paper`}>
              <Aperture size={14} /> Capture Evidence
            </button>
            <button onClick={handleTestDetection} disabled={cameraStatus !== CAMERA_STATUS.ONLINE} className={`${btnCls} bg-clay-600 text-white hover:bg-clay-700`}>
              <ScanSearch size={14} /> {detectionMode === 'MODEL' && modelReady ? 'Test Detection' : 'Simulate Waste Detection'}
            </button>

            {cameraError && (
              <p className="w-full text-xs text-crimson-600 bg-crimson-100 rounded-lg px-3 py-2 mt-1">{cameraError}</p>
            )}
          </div>
        </Card>

        <Card padded={false}>
          <div className="px-5 pt-5">
            <p className="font-display font-semibold text-ink">Camera Settings</p>
          </div>
          <div className="p-5 space-y-4 text-sm">
            <div>
              <p className="text-xs text-ink-faint mb-1">Camera Source</p>
              <select disabled className={`${selectCls} w-full opacity-80`}>
                <option>Laptop Webcam</option>
                <option disabled>External Camera (future deployment)</option>
              </select>
            </div>
            <div>
              <p className="text-xs text-ink-faint mb-1">Detection Mode</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={enableModelMode}
                  disabled={modelLoading}
                  className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    detectionMode === 'MODEL' && modelReady ? 'border-teal-600 bg-teal-100 text-teal-700' : 'border-line text-ink-soft hover:bg-paper'
                  }`}
                >
                  {modelLoading ? 'Loading model...' : 'Model AI'}
                </button>
                <button
                  onClick={() => setDetectionMode('DEMO')}
                  className={`flex-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    detectionMode === 'DEMO' ? 'border-teal-600 bg-teal-100 text-teal-700' : 'border-line text-ink-soft hover:bg-paper'
                  }`}
                >
                  Demo AI
                </button>
              </div>
              <p className="text-[11px] text-ink-faint mt-1.5">
                AI Detection Mode: <strong className="text-ink">{detectionMode === 'MODEL' && modelReady ? 'MODEL' : 'DEMO'}</strong>
                {detectionMode === 'MODEL' && modelReady && ' - browser COCO-SSD model, waste classes are best-effort proxies.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-line">
              <div>
                <p className="text-xs text-ink-faint">Camera ID</p>
                <p className="text-sm font-medium text-ink data-mono">CAM-DEMO-001</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Pond</p>
                <p className="text-sm font-medium text-ink">{pond?.name || '--'}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint">Status</p>
                <p className="text-sm font-medium text-ink">{cameraStatus.replace('_', ' ')}</p>
              </div>
              <div>
                <p className="text-xs text-ink-faint flex items-center gap-1"><MapPin size={11} /> Location</p>
                <p className="text-sm font-medium text-ink truncate">{pond?.location || '--'}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {resultBanner && (
        <div
          className={`rounded-xl2 border px-4 py-3 mb-6 flex items-center gap-3 ${
            resultBanner.risk === 'LOW'
              ? 'border-teal-200 bg-teal-100 text-teal-700'
              : resultBanner.risk === 'MEDIUM'
              ? 'border-amber-200 bg-amber-100 text-amber-700'
              : 'border-crimson-200 bg-crimson-100 text-crimson-700'
          }`}
        >
          {resultBanner.risk === 'LOW' ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
          <p className="text-sm font-medium">{resultBanner.message}</p>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card padded={false}>
          <div className="px-5 pt-5">
            <p className="font-display font-semibold text-ink">Detection Log</p>
          </div>
          <div className="divide-y divide-line mt-3 max-h-96 overflow-y-auto">
            {detections.map((d) => (
              <div key={d.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-ink capitalize">{d.type.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-ink-faint">Confidence {Math.round(d.confidence * 100)}% - {d.location}</p>
                </div>
                <div className="text-right shrink-0">
                  <StatusBadge map={DETECTION_STATUS} value={d.status} size="sm" />
                  <p className="text-[11px] text-ink-faint mt-1">{timeAgo(d.timestamp)}</p>
                </div>
              </div>
            ))}
            {detections.length === 0 && <EmptyState icon={Camera} title="No detections yet" subtitle="Start the camera and try Simulate Waste Detection." />}
          </div>
        </Card>

        <Card padded={false}>
          <div className="px-5 pt-5">
            <p className="font-display font-semibold text-ink">Evidence Viewer</p>
          </div>
          <div className="p-5 grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
            {evidence.map((e) => (
              <div key={e.id} className="rounded-lg border border-line overflow-hidden">
                <img src={e.image} alt="captured evidence" className="w-full h-24 object-cover bg-teal-950" />
                <div className="p-2">
                  <p className="text-[11px] font-medium text-ink data-mono">{e.id}</p>
                  <p className="text-[11px] text-ink-faint">{timeAgo(e.timestamp)}</p>
                </div>
              </div>
            ))}
            {evidence.length === 0 && (
              <div className="col-span-2">
                <EmptyState icon={ImageIcon} title="No evidence captured yet" subtitle="Use Capture Evidence or trigger a detection event." />
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
