const express = require('express');
const router = express.Router();
const c = require('../controllers/iotController');

// Future ESP32 hardware posts real sensor readings here.
router.post('/sensor-data', c.ingestSensorData);

module.exports = router;
