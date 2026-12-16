const serviceOrderService = require('../../business/service/ServiceOrderService');

class ServiceController {
  list(req, res) {
    res.json(serviceOrderService.getOrders(req.query));
  }

  stats(req, res) {
    res.json(serviceOrderService.getStats());
  }

  mechanics(req, res) {
    res.json(serviceOrderService.getMechanics());
  }

  getOne(req, res) {
    res.json(serviceOrderService.getOrder(req.params.id).toJSON());
  }

  create(req, res) {
    res.status(201).json(serviceOrderService.createOrder(req.body));
  }

  updateCosts(req, res) {
    res.json(serviceOrderService.updateCosts(req.params.id, req.body));
  }

  changeStatus(req, res) {
    res.json(serviceOrderService.changeStatus(req.params.id, req.body.status));
  }
}

module.exports = new ServiceController();
