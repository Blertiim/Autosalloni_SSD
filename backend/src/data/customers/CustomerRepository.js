const Database = require('../../shared/Database');

class CustomerRepository {
  constructor() {
    this.db = Database.getInstance();
  }

  findAll() {
    return this.db.getCollection('customers');
  }

  findById(id) {
    return this.findAll().find((c) => c.id === Number(id));
  }

  findByPersonalNumber(personalNumber) {
    return this.findAll().find((c) => c.personalNumber === personalNumber);
  }

  create(customer) {
    const newCustomer = { ...customer, id: this.db.nextId('customers') };
    this.findAll().push(newCustomer);
    this.db.save();
    return newCustomer;
  }

  update(id, changes) {
    const customer = this.findById(id);
    Object.assign(customer, changes);
    this.db.save();
    return customer;
  }

  delete(id) {
    const list = this.findAll();
    list.splice(list.findIndex((c) => c.id === Number(id)), 1);
    this.db.save();
  }
}

module.exports = new CustomerRepository();
