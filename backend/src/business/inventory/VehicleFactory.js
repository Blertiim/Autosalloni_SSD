const NewVehicle = require('./NewVehicle');
const UsedVehicle = require('./UsedVehicle');

// Factory: vendos cilin lloj te automjetit ta krijoje sipas kilometrazhit
class VehicleFactory {
  static NEW_VEHICLE_MAX_KM = 100;

  static create(data) {
    const mileage = Number(data.mileage) || 0;
    if (mileage <= VehicleFactory.NEW_VEHICLE_MAX_KM) {
      return new NewVehicle(data);
    }
    return new UsedVehicle(data);
  }
}

module.exports = VehicleFactory;
