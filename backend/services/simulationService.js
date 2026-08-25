/**
 * DEMO MODE simulation engine.
 * ----------------------------
 * There is no physical ESP32 or AI camera connected in this prototype.
 * This service generates realistic, slowly-drifting sensor readings on an
 * interval so the dashboard, charts and correlation engine have live data
 * to react to. Everything it produces is clearly a simulation - see the
 * "DEMO MODE" badge shown across the frontend.
 *
 * Real hardware later posts to POST /api/iot/sensor-data and
 * POST /api/ai/detection instead of this loop (see routes/iot.js and
 * routes/ai.js) - the rest of the pipeline (anomaly detection ->
 * correlation -> alert -> incident) is identical either way.
 */

const db = require('../database/db');
const { nanoid } = require('nanoid');
const { calculatePondHealthScore } = require('./healthScoreService');
const { detectSensorAnomaly, correlateEvents } = require('./correlationService');
const { generateAlert } = require('./alertService');

let intervalHandle = null;
let running = false;
const TICK_MS = 15000; // one simulated reading every 15s per pond while demo mode is on

function drift(value, magnitude, min, max) {
  const delta = (Math.random() - 0.5) * 2 * magnitude;
  const next = value + delta;
  return Math.max(min, Math.min(max, Number(next.toFixed(2))));
}

function nextReading(pond, lastReading) {
  const base = lastReading || {
    ph: 7.2,
    turbidity: 15,
    temperature: 27,
    dissolvedOxygen: 6.8,
    ecTds: 420,
    waterLevel: 2.6,
  };
  return {
    id: nanoid(10),
    pondId: pond.pondId,
    timestamp: new Date().toISOString(),
    ph: drift(base.ph, 0.15, 5.5, 9.2),
    turbidity: Math.max(2, drift(base.turbidity, 3, 2, 100)),
    temperature: drift(base.temperature, 0.4, 18, 36),
    dissolvedOxygen: Math.max(0.5, drift(base.dissolvedOxygen, 0.2, 0.5, 9)),
    ecTds: Math.max(50, drift(base.ecTds, 20, 50, 2200)),
    waterLevel: Math.max(0.2, drift(base.waterLevel, 0.05, 0.2, 4.5)),
  };
}

/** Occasionally injects a dramatic pollution-style spike so demos have something to show. */
function maybeInjectPollutionSpike(reading) {
  if (Math.random() < 0.06) {
    reading.turbidity = Math.round(reading.turbidity * (2.2 + Math.random() * 1.5));
    reading.dissolvedOxygen = Math.max(0.8, reading.dissolvedOxygen * 0.82);
    return true;
  }
  return false;
}

function maybeGenerateCameraEvent(pond, spiked) {
  const chance = spiked ? 0.7 : 0.03;
  if (Math.random() > chance) return null;
  const types = ['garbage_dumping', 'floating_waste', 'visible_pollution'];
  const type = spiked ? 'garbage_dumping' : types[Math.floor(Math.random() * types.length)];
  const confidence = Number((0.75 + Math.random() * 0.24).toFixed(2));
  const detection = {
    id: nanoid(10),
    pondId: pond.pondId,
    cameraId: `CAM-${pond.pondId.split('-')[1]}`,
    timestamp: new Date().toISOString(),
    type,
    confidence,
    location: `${['North', 'South', 'East', 'West'][Math.floor(Math.random() * 4)]} side of pond`,
    imageUrl: `/demo-media/detection-${(Math.floor(Math.random() * 4) + 1)}.svg`,
    status: confidence > 0.85 ? 'CONFIRMED_POLLUTION' : 'SUSPICIOUS',
  };
  db.table('camera_detections').insert(detection);
  return detection;
}

function tickOnce() {
  const ponds = db.table('ponds').getAll();
  const readingsTable = db.table('sensor_readings');

  ponds.forEach((pond) => {
    const priorReadings = readingsTable
      .getAll((r) => r.pondId === pond.pondId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const lastReading = priorReadings[0] || null;

    const reading = nextReading(pond, lastReading);
    const spiked = maybeInjectPollutionSpike(reading);
    readingsTable.insert(reading);

    const cameraEvent = maybeGenerateCameraEvent(pond, spiked);
    const anomalies = detectSensorAnomaly(lastReading, reading);
    const correlation = correlateEvents(cameraEvent, anomalies);

    const recentDetections = db
      .table('camera_detections')
      .getAll((d) => d.pondId === pond.pondId)
      .slice(-5);
    const scoreResult = calculatePondHealthScore(reading, recentDetections);

    db.table('ponds').update(pond.id, {
      healthScore: scoreResult.score,
      status: scoreResult.status,
      updatedAt: new Date().toISOString(),
      device: {
        ...pond.device,
        lastSync: new Date().toLocaleTimeString('en-IN'),
      },
    });

    if (correlation.risk !== 'LOW' || cameraEvent) {
      generateAlert(
        { ...pond, healthScore: scoreResult.score },
        correlation,
        anomalies,
        cameraEvent,
        { previous: lastReading, current: reading }
      );
    }
  });
}

function start() {
  if (running) return { running: true };
  running = true;
  tickOnce();
  intervalHandle = setInterval(tickOnce, TICK_MS);
  return { running: true };
}

function stop() {
  running = false;
  if (intervalHandle) clearInterval(intervalHandle);
  intervalHandle = null;
  return { running: false };
}

function status() {
  return { running, tickMs: TICK_MS };
}

module.exports = { start, stop, status, tickOnce };
