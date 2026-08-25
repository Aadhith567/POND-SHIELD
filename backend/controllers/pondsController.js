const db = require('../database/db');
const { nanoid } = require('nanoid');
const { calculatePondHealthScore } = require('../services/healthScoreService');

function getAll(req, res) {
  const ponds = db.table('ponds').getAll();
  res.json(ponds);
}

function getOne(req, res) {
  const pond = db.table('ponds').getAll((p) => p.pondId === req.params.id)[0];
  if (!pond) return res.status(404).json({ error: 'Pond not found' });
  res.json(pond);
}

function create(req, res) {
  const body = req.body || {};
  if (!body.name || !body.pondId) {
    return res.status(400).json({ error: 'name and pondId are required' });
  }
  const exists = db.table('ponds').getAll((p) => p.pondId === body.pondId).length > 0;
  if (exists) return res.status(409).json({ error: `Pond ${body.pondId} already exists` });

  const pond = {
    id: nanoid(10),
    pondId: body.pondId,
    name: body.name,
    location: body.location || '',
    latitude: Number(body.latitude) || 0,
    longitude: Number(body.longitude) || 0,
    district: body.district || '',
    state: body.state || '',
    panchayat: body.panchayat || '',
    pondType: body.pondType || 'Village Pond',
    responsibleAuthority: body.responsibleAuthority || 'Unassigned',
    installationDate: body.installationDate || new Date().toISOString().slice(0, 10),
    healthScore: 75,
    status: 'AT_RISK',
    device: { esp32: 'OFFLINE', sensorsOnline: 0, sensorsTotal: 6, camera: 'OFFLINE', connectivity: 'NONE', lastSync: null },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.table('ponds').insert(pond);
  res.status(201).json(pond);
}

function update(req, res) {
  const pond = db.table('ponds').getAll((p) => p.pondId === req.params.id)[0];
  if (!pond) return res.status(404).json({ error: 'Pond not found' });
  const updated = db.table('ponds').update(pond.id, { ...req.body, updatedAt: new Date().toISOString() });
  res.json(updated);
}

function remove(req, res) {
  const pond = db.table('ponds').getAll((p) => p.pondId === req.params.id)[0];
  if (!pond) return res.status(404).json({ error: 'Pond not found' });
  db.table('ponds').remove(pond.id);
  res.status(204).send();
}

function sensors(req, res) {
  const readings = db
    .table('sensor_readings')
    .getAll((r) => r.pondId === req.params.id)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  res.json(readings);
}

function health(req, res) {
  const readings = db
    .table('sensor_readings')
    .getAll((r) => r.pondId === req.params.id)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  if (!readings.length) return res.status(404).json({ error: 'No sensor data for this pond yet' });
  const detections = db.table('camera_detections').getAll((d) => d.pondId === req.params.id).slice(-5);
  const result = calculatePondHealthScore(readings[0], detections);
  res.json(result);
}

module.exports = { getAll, getOne, create, update, remove, sensors, health };
