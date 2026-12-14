const Vehicle = require('./Vehicle');

class NewVehicle extends Vehicle {
  getCondition() {
    return 'new';
  }

  getWarrantyMonths() {
    return 24;
  }
}

module.exports = NewVehicle;
