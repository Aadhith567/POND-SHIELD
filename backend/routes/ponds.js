const express = require('express');
const router = express.Router();
const c = require('../controllers/pondsController');

router.get('/', c.getAll);
router.post('/', c.create);
router.get('/:id', c.getOne);
router.put('/:id', c.update);
router.delete('/:id', c.remove);
router.get('/:id/sensors', c.sensors);
router.get('/:id/health', c.health);

module.exports = router;
