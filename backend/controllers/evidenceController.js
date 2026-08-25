const { nanoid } = require('nanoid');
const db = require('../database/db');

function getAll(req, res) {
  const { pondId } = req.query;
  let rows = db.table('evidence').getAll();
  if (pondId) rows = rows.filter((e) => e.pondId === pondId);
  rows = rows.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json(rows);
}

/**
 * Manual "Capture Evidence" button on the AI Camera page - a snapshot the
 * authority took deliberately, independent of any auto-generated detection.
 */
function create(req, res) {
  const body = req.body || {};
  if (!body.pondId || !body.image) {
    return res.status(400).json({ error: 'pondId and image are required' });
  }
  const pond = db.table('ponds').getAll((p) => p.pondId === body.pondId)[0];
  const now = new Date();
  const evidence = {
    id: `EVD-${nanoid(8).toUpperCase()}`,
    pondId: body.pondId,
    detectionId: body.detectionId || null,
    cameraId: body.cameraId || 'CAM-DEMO-001',
    date: now.toISOString().slice(0, 10),
    time: now.toLocaleTimeString('en-IN'),
    timestamp: now.toISOString(),
    image: body.image, // data URL captured client-side from the laptop webcam
    detectionType: body.detectionType || 'manual_capture',
    confidence: body.confidence ?? null,
    location: body.location || pond?.location || 'Unknown',
    source: body.source || 'LAPTOP_WEBCAM',
    label: 'POND-SHIELD PROTOTYPE EVIDENCE',
  };
  db.table('evidence').insert(evidence);
  res.status(201).json(evidence);
}

module.exports = { getAll, create };
