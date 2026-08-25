const express = require('express');
const router = express.Router();
const c = require('../controllers/actionsController');

router.get('/', c.getAll);
router.post('/', c.create);
router.put('/:id', c.update);

module.exports = router;
