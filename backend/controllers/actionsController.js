const db = require('../database/db');
const { nanoid } = require('nanoid');

function getAll(req, res) {
  const { incidentId } = req.query;
  let rows = db.table('actions').getAll();
  if (incidentId) rows = rows.filter((a) => a.incidentId === incidentId);
  res.json(rows);
}

function create(req, res) {
  const body = req.body || {};
  if (!body.incidentId || !body.actionType) {
    return res.status(400).json({ error: 'incidentId and actionType are required' });
  }
  const action = {
    id: nanoid(10),
    incidentId: body.incidentId,
    actionType: body.actionType,
    assignedTo: body.assignedTo || 'Unassigned',
    date: body.date || new Date().toISOString().slice(0, 10),
    description: body.description || '',
    status: body.status || 'PENDING',
    remarks: body.remarks || '',
  };
  db.table('actions').insert(action);

  // Reflect the new action on the incident's timeline automatically
  const incident = db.table('incidents').getById(body.incidentId);
  if (incident) {
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    db.table('incidents').update(incident.id, {
      timeline: [...(incident.timeline || []), { time, label: `Action logged: ${action.actionType}`, timestamp: new Date().toISOString() }],
    });
  }

  res.status(201).json(action);
}

function update(req, res) {
  const updated = db.table('actions').update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Action not found' });
  res.json(updated);
}

module.exports = { getAll, create, update };
