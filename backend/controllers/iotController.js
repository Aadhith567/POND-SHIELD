/**
 * FUTURE HARDWARE INTEGRATION (spec section 25)
 * -----------------------------------------------
 * A real ESP32 posts its readings straight to POST /api/iot/sensor-data
 * using this exact JSON shape:
 * {
 *   "pondId": "PND-001",
 *   "deviceId": "ESP32-001",
 *   "timestamp": "...",
 *   "ph": 7.2, "turbidity": 15, "temperature": 28.4,
 *   "dissolvedOxygen": 6.8, "ecTds": 420, "waterLevel": 2.8
 * }
 * No firmware or wiring changes are needed on the software side once a
 * real device exists - this handler runs the exact same anomaly ->
 * correlation -> alert pipeline the Demo Mode simulator uses.
 */

const { nanoid } = require('nanoid');
const db = require('../database/db');
const { calculatePondHealthScore } = require('../services/healthScoreService');
const { detectSensorAnomaly, correlateEvents } = require('../services/correlationService');
const { generateAlert } = require('../services/alertService');

function ingestSensorData(req, res) {
  const body = req.body || {};
  const required = ['pondId', 'ph', 'turbidity', 'temperature', 'dissolvedOxygen', 'ecTds', 'waterLevel'];
  const missing = required.filter((k) => body[k] === undefined || body[k] === null);
  if (missing.length) {
    return res.status(400).json({ error: `Missing fields: ${missing.join(', ')}` });
  }

  const pond = db.table('ponds').getAll((p) => p.pondId === body.pondId)[0];
  if (!pond) return res.status(404).json({ error: `Unknown pondId ${body.pondId}` });

  const readingsTable = db.table('sensor_readings');
  const lastReading = readingsTable
    .getAll((r) => r.pondId === body.pondId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0] || null;

  const reading = {
    id: nanoid(10),
    pondId: body.pondId,
    deviceId: body.deviceId || 'UNKNOWN-DEVICE',
    timestamp: body.timestamp || new Date().toISOString(),
    ph: Number(body.ph),
    turbidity: Number(body.turbidity),
    temperature: Number(body.temperature),
    dissolvedOxygen: Number(body.dissolvedOxygen),
    ecTds: Number(body.ecTds),
    waterLevel: Number(body.waterLevel),
  };
  readingsTable.insert(reading);

  const anomalies = detectSensorAnomaly(lastReading, reading);
  const recentDetections = db.table('camera_detections').getAll((d) => d.pondId === body.pondId).slice(-5);
  const scoreResult = calculatePondHealthScore(reading, recentDetections);

  db.table('ponds').update(pond.id, {
    healthScore: scoreResult.score,
    status: scoreResult.status,
    updatedAt: new Date().toISOString(),
    device: { ...pond.device, esp32: 'ONLINE', lastSync: new Date().toLocaleTimeString('en-IN') },
  });

  let alertResult = null;
  if (anomalies.length) {
    const correlation = correlateEvents(null, anomalies);
    alertResult = generateAlert(pond, correlation, anomalies, null, { previous: lastReading, current: reading });
  }

  res.status(201).json({ reading, healthScore: scoreResult, alert: alertResult?.alert || null });
}

module.exports = { ingestSensorData };
