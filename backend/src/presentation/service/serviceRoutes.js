const express = require('express');
const controller = require('./ServiceController');

const router = express.Router();

router.get('/', (req, res) => controller.list(req, res));
router.get('/stats', (req, res) => controller.stats(req, res));
router.get('/mechanics', (req, res) => controller.mechanics(req, res));
router.get('/:id', (req, res) => controller.getOne(req, res));
router.post('/', (req, res) => controller.create(req, res));
router.put('/:id', (req, res) => controller.updateCosts(req, res));
router.patch('/:id/status', (req, res) => controller.changeStatus(req, res));

module.exports = router;
