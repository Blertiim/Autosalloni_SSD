const Database = require('../../shared/Database');

class ServiceOrderRepository {
  constructor() {
    this.db = Database.getInstance();
  }

  findAll() {
    return this.db.getCollection('serviceOrders');
  }

  findById(id) {
    return this.findAll().find((o) => o.id === Number(id));
  }

  findActiveByVehicle(vehicleId) {
    return this.findAll().find(
      (o) => o.vehicleId === Number(vehicleId) && ['open', 'in_progress'].includes(o.status)
    );
  }

  create(order) {
    const newOrder = { ...order, id: this.db.nextId('serviceOrders') };
    this.findAll().push(newOrder);
    this.db.save();
    return newOrder;
  }

  update(id, changes) {
    const order = this.findById(id);
    Object.assign(order, changes);
    this.db.save();
    return order;
  }
}

module.exports = new ServiceOrderRepository();
