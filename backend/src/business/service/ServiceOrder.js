const AppError = require('../../shared/AppError');

const TRANSITIONS = {
  open: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const TYPES = ['maintenance', 'repair', 'inspection', 'preparation'];

class ServiceOrder {
  constructor(data) {
    Object.assign(this, data);
    this.laborCost = Number(data.laborCost) || 0;
    this.partsCost = Number(data.partsCost) || 0;
    this.status = data.status || 'open';
  }

  validate() {
    if (!TYPES.includes(this.type)) {
      throw new AppError('Lloji i servisit nuk eshte valid');
    }
    if (!this.description || this.description.trim().length < 5) {
      throw new AppError('Pershkrimi duhet te kete se paku 5 karaktere');
    }
    if (!this.mechanic) {
      throw new AppError('Zgjidhni mekanikun');
    }
    if (this.laborCost < 0 || this.partsCost < 0) {
      throw new AppError('Kostot nuk mund te jene negative');
    }
  }

  isInternal() {
    return !this.customerId;
  }

  moveTo(newStatus) {
    if (!TRANSITIONS[this.status].includes(newStatus)) {
      throw new AppError(`Porosia nuk mund te kaloje nga "${this.status}" ne "${newStatus}"`);
    }
    this.status = newStatus;
  }

  // garancia mbulon vetem riparimet
  getCustomerPrice() {
    if (this.isInternal()) return 0;
    if (this.underWarranty && this.type === 'repair') return 0;
    return this.laborCost + this.partsCost;
  }

  toJSON() {
    return {
      ...this,
      totalCost: this.laborCost + this.partsCost,
      customerPrice: this.getCustomerPrice(),
    };
  }
}

module.exports = ServiceOrder;
