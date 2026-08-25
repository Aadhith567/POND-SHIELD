const db = require('../database/db');
const simulation = require('../services/simulationService');

function demoStart(req, res) {
  res.json(simulation.start());
}
function demoStop(req, res) {
  res.json(simulation.stop());
}
function demoStatus(req, res) {
  res.json(simulation.status());
}

function login(req, res) {
  const { email, password } = req.body || {};
  const user = db.table('users').getAll((u) => u.email === email && u.password === password)[0];
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });
  res.json({ token: `demo-token-${user.id}`, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

function demoLogin(req, res) {
  const user = db.table('users').getAll()[0];
  res.json({ token: `demo-token-${user.id}`, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}

function reportsSummary(req, res) {
  const { pondId, type } = req.query;
  const pond = pondId ? db.table('ponds').getAll((p) => p.pondId === pondId)[0] : null;
  if (pondId && !pond) return res.status(404).json({ error: 'Pond not found' });

  const readings = db.table('sensor_readings').getAll((r) => !pondId || r.pondId === pondId);
  const incidents = db.table('incidents').getAll((i) => !pondId || i.pondId === pondId);
  const actions = db.table('actions').getAll((a) => incidents.some((i) => i.id === a.incidentId));

  res.json({
    reportType: type || 'Pond Health Report',
    generatedAt: new Date().toISOString(),
    pond: pond || null,
    sensorSummary: {
      readingCount: readings.length,
      latest: readings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0] || null,
    },
    incidents,
    actions,
  });
}

module.exports = { demoStart, demoStop, demoStatus, login, demoLogin, reportsSummary };
