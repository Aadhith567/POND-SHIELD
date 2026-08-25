const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

const pondsRoutes = require('./routes/ponds');
const alertsRoutes = require('./routes/alerts');
const incidentsRoutes = require('./routes/incidents');
const actionsRoutes = require('./routes/actions');
const cameraRoutes = require('./routes/camera');
const iotRoutes = require('./routes/iot');
const aiRoutes = require('./routes/ai');
const evidenceRoutes = require('./routes/evidence');
const systemRoutes = require('./routes/system');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' })); // webcam evidence frames are base64 data URLs
app.use(morgan('dev'));

// Ensure the JSON "database" exists (seeds itself on first boot)
require('./database/db');

app.get('/api/health-check', (req, res) => {
  res.json({ status: 'ok', service: 'pond-shield-backend', time: new Date().toISOString() });
});

app.use('/api/ponds', pondsRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/incidents', incidentsRoutes);
app.use('/api/actions', actionsRoutes);
app.use('/api/camera', cameraRoutes);
app.use('/api/iot', iotRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api', systemRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
});

// Centralized error handling so a bad request never crashes the demo
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

app.listen(PORT, () => {
  console.log(`\nPOND-SHIELD backend running at http://localhost:${PORT}`);
  console.log(`Try: http://localhost:${PORT}/api/health-check\n`);
});
