const Vehicle = require('./Vehicle');

class UsedVehicle extends Vehicle {
  getCondition() {
    return 'used';
  }

  // veturat me pak kilometra marrin 6 muaj garanci, te tjerat 3
  getWarrantyMonths() {
    return this.mileage < 100000 ? 6 : 3;
  }
}

module.exports = UsedVehicle;
