const AppError = require('../../shared/AppError');

const STATUS_FLOW = {
  available: ['reserved', 'sold', 'in_service'],
  reserved: ['available', 'sold'],
  in_service: ['available'],
  sold: ['available'],
};

class Vehicle {
  constructor(data) {
    this.id = data.id;
    this.vin = data.vin;
    this.make = data.make;
    this.model = data.model;
    this.year = Number(data.year);
    this.mileage = Number(data.mileage) || 0;
    this.color = data.color || '';
    this.fuelType = data.fuelType || 'Benzine';
    this.transmission = data.transmission || 'Manual';
    this.purchasePrice = Number(data.purchasePrice) || 0;
    this.price = Number(data.price);
    this.status = data.status || 'available';
    this.addedAt = data.addedAt || new Date().toISOString();
  }

  validate() {
    if (!this.vin || this.vin.length !== 17) {
      throw new AppError('VIN duhet te kete 17 karaktere');
    }
    if (!this.make || !this.model) {
      throw new AppError('Marka dhe modeli jane te detyrueshme');
    }
    const currentYear = new Date().getFullYear();
    if (!this.year || this.year < 1980 || this.year > currentYear + 1) {
      throw new AppError('Viti i prodhimit nuk eshte valid');
    }
    if (!this.price || this.price <= 0) {
      throw new AppError('Cmimi duhet te jete me i madh se 0');
    }
  }

  canChangeStatusTo(newStatus) {
    return (STATUS_FLOW[this.status] || []).includes(newStatus);
  }

  getProfit() {
    return this.price - this.purchasePrice;
  }

  getCondition() {
    return 'used';
  }

  getWarrantyMonths() {
    return 0;
  }

  toJSON() {
    return {
      id: this.id,
      vin: this.vin,
      make: this.make,
      model: this.model,
      year: this.year,
      mileage: this.mileage,
      color: this.color,
      fuelType: this.fuelType,
      transmission: this.transmission,
      purchasePrice: this.purchasePrice,
      price: this.price,
      status: this.status,
      addedAt: this.addedAt,
      condition: this.getCondition(),
      warrantyMonths: this.getWarrantyMonths(),
    };
  }
}

module.exports = Vehicle;
