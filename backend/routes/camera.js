const express = require('express');
const router = express.Router();
const c = require('../controllers/cameraController');

router.get('/detections', c.getDetections);

module.exports = router;
