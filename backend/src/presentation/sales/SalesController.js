const salesService = require('../../business/sales/SalesService');

class SalesController {
  list(req, res) {
    res.json(salesService.getSales(req.query));
  }

  stats(req, res) {
    res.json(salesService.getStats());
  }

  getOne(req, res) {
    res.json(salesService.getSale(req.params.id));
  }

  offer(req, res) {
    res.json(salesService.calculateOffer(req.body));
  }

  create(req, res) {
    res.status(201).json(salesService.createSale(req.body, req.user));
  }

  cancel(req, res) {
    res.json(salesService.cancelSale(req.params.id, req.body.reason));
  }
}

module.exports = new SalesController();
