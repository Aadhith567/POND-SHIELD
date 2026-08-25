const db = require('../database/db');

function getAll(req, res) {
  const { pondId, status, severity } = req.query;
  let rows = db.table('incidents').getAll();
  if (pondId) rows = rows.filter((i) => i.pondId === pondId);
  if (status) rows = rows.filter((i) => i.status === status);
  if (severity) rows = rows.filter((i) => i.severity === severity);
  rows = rows.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json(rows);
}

function getOne(req, res) {
  const incident = db.table('incidents').getById(req.params.id);
  if (!incident) return res.status(404).json({ error: 'Incident not found' });
  const relatedActions = db.table('actions').getAll((a) => a.incidentId === incident.id);
  res.json({ ...incident, actions: relatedActions });
}

function create(req, res) {
  const incident = { status: 'OPEN', timeline: [], ...req.body };
  db.table('incidents').insert(incident);
  res.status(201).json(incident);
}

function update(req, res) {
  const incident = db.table('incidents').getById(req.params.id);
  if (!incident) return res.status(404).json({ error: 'Incident not found' });

  const patch = { ...req.body };
  if (patch.status && patch.status !== incident.status) {
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const labelMap = {
      VERIFIED: 'Evidence verified by authority',
      INSPECTION_STARTED: 'Field inspection started',
      ACTION_TAKEN: 'Corrective action recorded',
      RESOLVED: 'Incident resolved',
    };
    const label = labelMap[patch.status] || `Status changed to ${patch.status}`;
    patch.timeline = [...(incident.timeline || []), { time, label, timestamp: new Date().toISOString() }];
  }
  const updated = db.table('incidents').update(req.params.id, patch);
  res.json(updated);
}

module.exports = { getAll, getOne, create, update };
