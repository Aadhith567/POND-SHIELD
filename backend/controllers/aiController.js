/**
 * FUTURE AI CAMERA INTEGRATION (spec section 26)
 * ------------------------------------------------
 * A real computer-vision service posts detections to POST /api/ai/detection:
 * {
 *   "pondId": "PND-001", "cameraId": "CAM-001",
 *   "type": "garbage_dumping", "confidence": 0.94,
 *   "timestamp": "...", "imageUrl": "..."
 * }
 * The event is handed straight to the correlation engine against the pond's
 * most recent sensor reading, exactly like the Demo Mode simulator does.
 */

const { nanoid } = require('nanoid');
const db = require('../database/db');
const { correlateEvents, detectSensorAnomaly } = require('../services/correlationService');
const { generateAlert } = require('../services/alertService');

function ingestDetection(req, res) {
  const body = req.body || {};
  if (!body.pondId || !body.type || body.confidence === undefined) {
    return res.status(400).json({ error: 'pondId, type and confidence are required' });
  }
  const pond = db.table('ponds').getAll((p) => p.pondId === body.pondId)[0];
  if (!pond) return res.status(404).json({ error: `Unknown pondId ${body.pondId}` });

  const detection = {
    id: nanoid(10),
    pondId: body.pondId,
    cameraId: body.cameraId || `CAM-${body.pondId.split('-')[1]}`,
    timestamp: body.timestamp || new Date().toISOString(),
    type: body.type,
    confidence: Number(body.confidence),
    location: body.location || pond.location,
    imageUrl: body.imageUrl || '/demo-media/detection-1.svg',
    status: Number(body.confidence) > 0.85 ? 'CONFIRMED_POLLUTION' : 'SUSPICIOUS',
  };
  db.table('camera_detections').insert(detection);

  // Evidence Capture (spec 27A): every detection event stores its frame,
  // even if the authority never clicks "Capture Evidence" manually.
  if (body.image) {
    db.table('evidence').insert({
      id: `EVD-${nanoid(8).toUpperCase()}`,
      pondId: body.pondId,
      detectionId: detection.id,
      cameraId: detection.cameraId,
      date: detection.timestamp.slice(0, 10),
      time: new Date(detection.timestamp).toLocaleTimeString('en-IN'),
      timestamp: detection.timestamp,
      image: body.image,
      detectionType: detection.type,
      confidence: detection.confidence,
      location: detection.location,
      source: body.source || 'LAPTOP_WEBCAM',
      label: 'POND-SHIELD PROTOTYPE EVIDENCE',
    });
  }

  const readings = db
    .table('sensor_readings')
    .getAll((r) => r.pondId === body.pondId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const anomalies = readings.length >= 2 ? detectSensorAnomaly(readings[1], readings[0]) : [];
  const correlation = correlateEvents(detection, anomalies);
  const alertResult = generateAlert(pond, correlation, anomalies, detection, {
    previous: readings[1] || null,
    current: readings[0] || null,
  });

  res.status(201).json({ detection, correlation, alert: alertResult?.alert || null, incident: alertResult?.incident || null });
}

module.exports = { ingestDetection };
