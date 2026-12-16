const express = require('express');
const controller = require('./SalesController');

const router = express.Router();

router.get('/', (req, res) => controller.list(req, res));
router.get('/stats', (req, res) => controller.stats(req, res));
router.get('/:id', (req, res) => controller.getOne(req, res));
router.post('/offer', (req, res) => controller.offer(req, res));
router.post('/', (req, res) => controller.create(req, res));
router.patch('/:id/cancel', (req, res) => controller.cancel(req, res));

module.exports = router;
