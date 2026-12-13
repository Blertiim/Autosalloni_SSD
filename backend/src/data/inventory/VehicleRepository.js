const Database = require('../../shared/Database');

class VehicleRepository {
  constructor() {
    this.db = Database.getInstance();
  }

  findAll() {
    return this.db.getCollection('vehicles');
  }

  findById(id) {
    return this.findAll().find((v) => v.id === Number(id));
  }

  findByVin(vin) {
    return this.findAll().find((v) => v.vin.toUpperCase() === vin.toUpperCase());
  }

  create(vehicle) {
    const newVehicle = { ...vehicle, id: this.db.nextId('vehicles') };
    this.findAll().push(newVehicle);
    this.db.save();
    return newVehicle;
  }

  update(id, changes) {
    const vehicle = this.findById(id);
    Object.assign(vehicle, changes);
    this.db.save();
    return vehicle;
  }

  delete(id) {
    const list = this.findAll();
    const index = list.findIndex((v) => v.id === Number(id));
    list.splice(index, 1);
    this.db.save();
  }
}

module.exports = new VehicleRepository();
