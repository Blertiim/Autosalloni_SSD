const PaymentStrategy = require('./PaymentStrategy');
const AppError = require('../../../shared/AppError');

class FinancingPayment extends PaymentStrategy {
  constructor() {
    super('financing');
    this.yearlyRate = 0.065;
    this.minDownPercent = 0.2;
  }

  calculate(price, options) {
    const months = Number(options.months);
    const downPayment = Number(options.downPayment) || 0;

    if (![12, 24, 36, 48, 60, 72, 84].includes(months)) {
      throw new AppError('Kredia mund te jete nga 12 deri ne 84 muaj');
    }
    if (downPayment < price * this.minDownPercent) {
      throw new AppError('Pagesa fillestare duhet te jete se paku 20% e cmimit');
    }

    const monthly = this.monthlyInstallment(price - downPayment, this.yearlyRate, months);
    return {
      downPayment,
      months,
      monthlyPayment: Math.round(monthly * 100) / 100,
      totalToPay: Math.round((downPayment + monthly * months) * 100) / 100,
    };
  }
}

module.exports = FinancingPayment;
