const db = require('../database/db');

function getDetections(req, res) {
  const { pondId } = req.query;
  let rows = db.table('camera_detections').getAll();
  if (pondId) rows = rows.filter((d) => d.pondId === pondId);
  rows = rows.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json(rows);
}

module.exports = { getDetections };
