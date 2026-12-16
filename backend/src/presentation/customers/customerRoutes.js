const express = require('express');
const controller = require('./CustomerController');

const router = express.Router();

router.get('/', (req, res) => controller.list(req, res));
router.get('/:id', (req, res) => controller.getOne(req, res));
router.post('/', (req, res) => controller.create(req, res));
router.put('/:id', (req, res) => controller.update(req, res));
router.delete('/:id', (req, res) => controller.remove(req, res));
router.get('/:id/interactions', (req, res) => controller.interactions(req, res));
router.post('/:id/interactions', (req, res) => controller.addInteraction(req, res));

module.exports = router;
