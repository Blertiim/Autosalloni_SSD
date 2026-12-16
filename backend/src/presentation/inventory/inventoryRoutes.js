const express = require('express');
const controller = require('./InventoryController');

const router = express.Router();

router.get('/', (req, res) => controller.list(req, res));
router.get('/stats', (req, res) => controller.stats(req, res));
router.get('/:id', (req, res) => controller.getOne(req, res));
router.post('/', (req, res) => controller.create(req, res));
router.put('/:id', (req, res) => controller.update(req, res));
router.delete('/:id', (req, res) => controller.remove(req, res));
router.patch('/:id/reserve', (req, res) => controller.reserve(req, res));
router.patch('/:id/release', (req, res) => controller.release(req, res));

module.exports = router;
