# POND-SHIELD
### Smart Water Body Protection System — AI + IoT Monitoring for India's Ponds

A functional full-stack prototype: React/Vite frontend + Express backend, implementing the full
**SENSE → WATCH → CORRELATE → ALERT → ACT → VERIFY → RECORD** workflow described in the project brief.

> **This is a prototype.** No physical ESP32 hardware is connected. Sensor data is simulated by
> **Demo Mode**. The AI camera page uses your **laptop's webcam** as a stand-in for the outdoor AI
> camera, with either a real (best-effort) browser object-detection model or a clearly-labelled
> **Simulated AI Event**. Nothing here is presented as connected to real field hardware.

---

## 1. Folder Structure

```
pond-shield/
├── backend/
│   ├── controllers/       # request handlers (ponds, alerts, incidents, actions, camera, iot, ai, evidence, system)
│   ├── routes/             # Express routers, one per resource
│   ├── services/           # health score engine, correlation engine, alert generator, demo simulator
│   ├── models/schema.js    # JSDoc data model reference
│   ├── database/           # JSON file-store "database" (db.js) + seed generator
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/     # common/, dashboard/, ponds/, incidents/ - reusable UI pieces
│   │   ├── pages/           # one file per app page (Dashboard, Ponds, PondDetails, ...)
│   │   ├── layouts/         # Sidebar, AppLayout, NotificationBell
│   │   ├── charts/           # SensorLineChart (Recharts wrapper)
│   │   ├── services/         # api.js (backend client), camera/ (CameraProvider abstraction), aiDetection.js
│   │   ├── context/           # AuthContext, DemoModeContext
│   │   ├── utils/              # status/severity maps, sensor helpers, formatters
│   │   ├── App.jsx, main.jsx
│   ├── public/demo-media/      # placeholder SVGs used by the simulated AI camera
│   └── package.json
│
└── README.md
```

## 2. Running It Locally

You need two terminals (backend + frontend). Node.js 18+ recommended.

**Terminal 1 — backend:**
```bash
cd backend
npm install
node database/generateSeed.js   # generates 10 ponds, 180+ sensor readings, 10 incidents
npm run dev                      # starts Express on http://localhost:4000
```

**Terminal 2 — frontend:**
```bash
cd frontend
npm install
npm run dev                      # starts Vite on http://localhost:5173
```

Open **http://localhost:5173**. The frontend proxies `/api/*` to `http://localhost:4000` (see
`frontend/vite.config.js`), so no CORS setup is needed in development.

**Login:** click **Demo Login**, or use `admin@pondshield.demo` / `admin123`.

> The backend "database" is a single JSON file at `backend/database/pondshield.json`, generated
> from `backend/database/seed.json` on first boot. Delete `pondshield.json` and re-run
> `node database/generateSeed.js` any time you want a clean slate.

## 3. Demo Mode

Toggle **Demo Mode** from the top bar or the Settings page. While on, the backend generates a new,
realistically-drifting sensor reading for every pond roughly every 15 seconds, occasionally injects
a pollution-style spike, and sometimes fires a simulated AI camera detection — running every event
through the *real* anomaly-detection → correlation → alert → incident pipeline. This is what powers
the live dashboard, Live Monitoring charts, and Alerts/Incidents pages without any hardware attached.

## 4. The Laptop-Webcam AI Camera Prototype

Go to **AI Camera**, pick a pond, and click **Start Camera** — your browser will ask for webcam
permission (it never activates automatically). You can then:

- **Model AI** — attempts to load a small browser object-detection model
  (`@tensorflow-models/coco-ssd`) and looks for waste-adjacent object classes (bottles, bags, etc.)
  in the live feed. If the model can't load (offline, unsupported browser), the UI automatically
  falls back to Demo AI and says so.
- **Demo AI / "Simulate Waste Detection"** — always available, produces a synthetic detection event
  clearly labelled **"SIMULATED AI EVENT"**. It is never presented as a real detection.
- **Capture Evidence** — grabs the current frame, watermarks it "POND-SHIELD PROTOTYPE EVIDENCE",
  and stores it via `POST /api/evidence`.

Either detection mode calls the exact same endpoint a real outdoor AI camera would
(`POST /api/ai/detection`), so the correlation engine, alerting, and incident creation behave
identically to the real-hardware path. This lets you demonstrate the complete
**SENSE → WATCH → CORRELATE → ALERT → VERIFY → ACT → RECORD** loop in under 3 minutes: start camera
→ trigger a detection → watch the alert/incident appear → open the incident → verify → record a
corrective action → mark resolved → dashboard updates.

Camera access is implemented behind a `CameraProvider` abstraction
(`frontend/src/services/camera/`) with `LaptopWebcamProvider` (used today) and an
`ExternalCameraProvider` stub, so swapping in a real outdoor camera later doesn't require UI changes.

## 5. Where the Core Logic Lives

| Feature | File |
|---|---|
| Pond Health Score (`calculatePondHealthScore()`) | `backend/services/healthScoreService.js` |
| Sensor + camera correlation engine (`correlateEvents()`, `detectSensorAnomaly()`) | `backend/services/correlationService.js` |
| Alert/incident generation pipeline (`generateAlert()`) | `backend/services/alertService.js` |
| Demo Mode sensor/camera simulator | `backend/services/simulationService.js` |
| REST API endpoints | `backend/routes/*.js` → `backend/controllers/*.js` |
| Data models (documentation) | `backend/models/schema.js` |
| Browser waste-detection (model + demo fallback) | `frontend/src/services/aiDetection.js` |
| Camera abstraction (laptop webcam / future external camera) | `frontend/src/services/camera/` |

**Scoring/correlation are clearly labelled prototypes.** The thresholds in
`healthScoreService.js` and the rules in `correlationService.js` are simplified, explainable models
built for demonstration — not official environmental standards. Both files say so at the top.

## 6. Connecting Real Hardware Later

Nothing above the data layer needs to change. Point real hardware at these two endpoints (also shown
live, with copy buttons, on the in-app **Settings** page):

**ESP32 sensor node →**
```
POST /api/iot/sensor-data
{
  "pondId": "PND-001", "deviceId": "ESP32-001", "timestamp": "...",
  "ph": 7.2, "turbidity": 15, "temperature": 28.4,
  "dissolvedOxygen": 6.8, "ecTds": 420, "waterLevel": 2.8
}
```

**Outdoor AI camera / ESP32-CAM / CCTV →**
```
POST /api/ai/detection
{
  "pondId": "PND-001", "cameraId": "CAM-001", "type": "garbage_dumping",
  "confidence": 0.94, "timestamp": "...", "imageUrl": "..."
}
```

Both run through the same `detectSensorAnomaly()` / `correlateEvents()` / `generateAlert()` pipeline
Demo Mode uses — no duplicate logic to maintain.

## 7. Full REST API Reference

```
GET    /api/health-check

POST   /api/auth/login              { email, password }
POST   /api/auth/demo-login

GET    /api/ponds
POST   /api/ponds
GET    /api/ponds/:id
PUT    /api/ponds/:id
DELETE /api/ponds/:id
GET    /api/ponds/:id/sensors
GET    /api/ponds/:id/health

GET    /api/alerts        ?severity&status&pondId&type
POST   /api/alerts
PUT    /api/alerts/:id

GET    /api/incidents     ?pondId&status&severity
GET    /api/incidents/:id
POST   /api/incidents
PUT    /api/incidents/:id

GET    /api/actions       ?incidentId
POST   /api/actions
PUT    /api/actions/:id

GET    /api/camera/detections   ?pondId

GET    /api/evidence      ?pondId
POST   /api/evidence

POST   /api/iot/sensor-data     (future ESP32 hardware)
POST   /api/ai/detection        (future AI camera hardware)

POST   /api/demo/start
POST   /api/demo/stop
GET    /api/demo/status

GET    /api/reports        ?pondId&type
```

## 8. What's Simulated vs. Real

| Thing | Status |
|---|---|
| Frontend, backend, REST API, database | **Real**, runs locally |
| Health score + correlation engine logic | **Real** logic, prototype thresholds (clearly labelled) |
| Sensor readings (no ESP32 attached) | **Simulated** by Demo Mode |
| AI camera detections in Demo AI mode | **Simulated**, labelled "SIMULATED AI EVENT" |
| AI camera detections in Model AI mode | **Real** browser inference (COCO-SSD), waste classes are best-effort proxies — still not the production-grade model described for full deployment |
| Laptop webcam video | **Real** live video via `getUserMedia()` |
| Evidence images | **Real** captured frames from your webcam, stored locally |

## 9. Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, Lucide icons, React Router, TensorFlow.js + COCO-SSD (optional)
- **Backend:** Node.js, Express
- **Storage:** dependency-free JSON file store (`backend/database/db.js`), abstracted behind a
  table-based API so it can be swapped for real SQLite/Postgres without touching routes or controllers
