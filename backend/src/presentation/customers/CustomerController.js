const customerService = require('../../business/customers/CustomerService');

class CustomerController {
  list(req, res) {
    res.json(customerService.getCustomers(req.query.search));
  }

  getOne(req, res) {
    res.json(customerService.getCustomer(req.params.id).toJSON());
  }

  create(req, res) {
    res.status(201).json(customerService.addCustomer(req.body));
  }

  update(req, res) {
    res.json(customerService.updateCustomer(req.params.id, req.body));
  }

  remove(req, res) {
    customerService.removeCustomer(req.params.id);
    res.status(204).end();
  }

  interactions(req, res) {
    res.json(customerService.getInteractions(req.params.id));
  }

  addInteraction(req, res) {
    res.status(201).json(customerService.addInteraction(req.params.id, req.body, req.user));
  }
}

module.exports = new CustomerController();
