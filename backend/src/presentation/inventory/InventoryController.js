const inventoryService = require('../../business/inventory/InventoryService');

class InventoryController {
  list(req, res) {
    res.json(inventoryService.getVehicles(req.query));
  }

  stats(req, res) {
    res.json(inventoryService.getStats());
  }

  getOne(req, res) {
    res.json(inventoryService.getVehicle(req.params.id).toJSON());
  }

  create(req, res) {
    res.status(201).json(inventoryService.addVehicle(req.body));
  }

  update(req, res) {
    res.json(inventoryService.updateVehicle(req.params.id, req.body));
  }

  remove(req, res) {
    inventoryService.removeVehicle(req.params.id);
    res.status(204).end();
  }

  reserve(req, res) {
    res.json(inventoryService.reserveVehicle(req.params.id).toJSON());
  }

  release(req, res) {
    res.json(inventoryService.releaseVehicle(req.params.id).toJSON());
  }
}

module.exports = new InventoryController();
