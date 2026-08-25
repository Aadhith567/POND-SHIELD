const express = require('express');
const router = express.Router();
const c = require('../controllers/systemController');

router.post('/auth/login', c.login);
router.post('/auth/demo-login', c.demoLogin);
router.post('/demo/start', c.demoStart);
router.post('/demo/stop', c.demoStop);
router.get('/demo/status', c.demoStatus);
router.get('/reports', c.reportsSummary);

module.exports = router;
