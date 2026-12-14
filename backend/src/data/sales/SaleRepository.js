const Database = require('../../shared/Database');

class SaleRepository {
  constructor() {
    this.db = Database.getInstance();
  }

  findAll() {
    return this.db.getCollection('sales');
  }

  findById(id) {
    return this.findAll().find((s) => s.id === Number(id));
  }

  findCompletedByVehicle(vehicleId) {
    return this.findAll().find((s) => s.vehicleId === Number(vehicleId) && s.status === 'completed');
  }

  create(sale) {
    const newSale = { ...sale, id: this.db.nextId('sales') };
    this.findAll().push(newSale);
    this.db.save();
    return newSale;
  }

  update(id, changes) {
    const sale = this.findById(id);
    Object.assign(sale, changes);
    this.db.save();
    return sale;
  }
}

module.exports = new SaleRepository();
