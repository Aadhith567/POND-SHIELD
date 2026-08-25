const express = require('express');
const router = express.Router();
const c = require('../controllers/aiController');

// Future AI camera / computer-vision service posts detections here.
router.post('/detection', c.ingestDetection);

module.exports = router;
