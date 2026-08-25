const db = require('../database/db');
const { nanoid } = require('nanoid');

function getAll(req, res) {
  const { severity, status, pondId, type } = req.query;
  let rows = db.table('alerts').getAll();
  if (severity) rows = rows.filter((a) => a.severity === severity);
  if (status) rows = rows.filter((a) => a.status === status);
  if (pondId) rows = rows.filter((a) => a.pondId === pondId);
  if (type) rows = rows.filter((a) => a.type === type);
  rows = rows.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json(rows);
}

function create(req, res) {
  const alert = { id: `ALT-${nanoid(6).toUpperCase()}`, status: 'NEW', ...req.body };
  db.table('alerts').insert(alert);
  res.status(201).json(alert);
}

function update(req, res) {
  const updated = db.table('alerts').update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Alert not found' });
  res.json(updated);
}

module.exports = { getAll, create, update };
