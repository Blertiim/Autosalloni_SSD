const vehicleRepository = require('../../data/inventory/VehicleRepository');
const VehicleFactory = require('./VehicleFactory');
const AppError = require('../../shared/AppError');

class InventoryService {
  getVehicles(filters = {}) {
    let vehicles = vehicleRepository.findAll().map((v) => VehicleFactory.create(v));

    if (filters.status) {
      vehicles = vehicles.filter((v) => v.status === filters.status);
    }
    if (filters.search) {
      const text = filters.search.toLowerCase();
      vehicles = vehicles.filter((v) =>
        `${v.make} ${v.model} ${v.vin}`.toLowerCase().includes(text)
      );
    }
    if (filters.maxPrice) {
      vehicles = vehicles.filter((v) => v.price <= Number(filters.maxPrice));
    }

    return vehicles.map((v) => v.toJSON());
  }

  getVehicle(id) {
    const data = vehicleRepository.findById(id);
    if (!data) {
      throw new AppError('Automjeti nuk u gjet', 404);
    }
    return VehicleFactory.create(data);
  }

  addVehicle(data) {
    const vehicle = VehicleFactory.create({ ...data, status: 'available' });
    vehicle.validate();

    if (vehicleRepository.findByVin(vehicle.vin)) {
      throw new AppError('Ekziston nje automjet me kete VIN');
    }

    const { condition, warrantyMonths, id, ...toSave } = vehicle.toJSON();
    const saved = vehicleRepository.create(toSave);
    return VehicleFactory.create(saved).toJSON();
  }

  updateVehicle(id, data) {
    const current = this.getVehicle(id);
    const updated = VehicleFactory.create({ ...current.toJSON(), ...data, id: current.id, status: current.status });
    updated.validate();

    const sameVin = vehicleRepository.findByVin(updated.vin);
    if (sameVin && sameVin.id !== current.id) {
      throw new AppError('Ekziston nje automjet me kete VIN');
    }

    const { condition, warrantyMonths, ...toSave } = updated.toJSON();
    return VehicleFactory.create(vehicleRepository.update(id, toSave)).toJSON();
  }

  removeVehicle(id) {
    const vehicle = this.getVehicle(id);
    if (vehicle.status !== 'available') {
      throw new AppError('Mund te fshihen vetem automjetet qe jane ne dispozicion');
    }
    vehicleRepository.delete(id);
  }

  changeStatus(id, newStatus) {
    const vehicle = this.getVehicle(id);
    if (!vehicle.canChangeStatusTo(newStatus)) {
      throw new AppError(`Automjeti nuk mund te kaloje nga "${vehicle.status}" ne "${newStatus}"`);
    }
    vehicleRepository.update(id, { status: newStatus });
    vehicle.status = newStatus;
    return vehicle;
  }

  // sherbimet qe i perdorin modulet tjera
  reserveVehicle(id) {
    return this.changeStatus(id, 'reserved');
  }

  releaseVehicle(id) {
    this.expectStatus(id, 'reserved');
    return this.changeStatus(id, 'available');
  }

  markAsSold(id) {
    return this.changeStatus(id, 'sold');
  }

  sendToService(id) {
    return this.changeStatus(id, 'in_service');
  }

  returnFromService(id) {
    this.expectStatus(id, 'in_service');
    return this.changeStatus(id, 'available');
  }

  returnToStock(id) {
    this.expectStatus(id, 'sold');
    return this.changeStatus(id, 'available');
  }

  expectStatus(id, status) {
    const vehicle = this.getVehicle(id);
    if (vehicle.status !== status) {
      throw new AppError(`Ky veprim kerkon qe automjeti te jete "${status}"`);
    }
  }

  getStats() {
    const vehicles = this.getVehicles();
    const inStock = vehicles.filter((v) => v.status !== 'sold');

    return {
      total: vehicles.length,
      available: vehicles.filter((v) => v.status === 'available').length,
      reserved: vehicles.filter((v) => v.status === 'reserved').length,
      inService: vehicles.filter((v) => v.status === 'in_service').length,
      sold: vehicles.filter((v) => v.status === 'sold').length,
      stockValue: inStock.reduce((sum, v) => sum + v.price, 0),
    };
  }
}

module.exports = new InventoryService();
