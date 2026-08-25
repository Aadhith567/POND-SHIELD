const express = require('express');
const router = express.Router();
const c = require('../controllers/incidentsController');

router.get('/', c.getAll);
router.post('/', c.create);
router.get('/:id', c.getOne);
router.put('/:id', c.update);

module.exports = router;
