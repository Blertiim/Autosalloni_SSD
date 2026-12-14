const PaymentStrategy = require('./PaymentStrategy');
const AppError = require('../../../shared/AppError');

class LeasingPayment extends PaymentStrategy {
  constructor() {
    super('leasing');
    this.yearlyRate = 0.045;
    this.residualPercent = 0.3;
  }

  calculate(price, options) {
    const months = Number(options.months);
    const downPayment = Number(options.downPayment) || 0;

    if (![24, 36, 48].includes(months)) {
      throw new AppError('Lizingu lejohet vetem per 24, 36 ose 48 muaj');
    }

    // vlera e mbetur paguhet ne fund te lizingut, keshtu kesti mujor eshte me i ulet
    const residual = price * this.residualPercent;
    const financed = price - downPayment - residual;
    if (financed <= 0) {
      throw new AppError('Pagesa fillestare eshte shume e larte per lizing');
    }

    const monthly = this.monthlyInstallment(financed, this.yearlyRate, months);
    return {
      downPayment,
      months,
      monthlyPayment: Math.round(monthly * 100) / 100,
      residualValue: residual,
      totalToPay: Math.round((downPayment + monthly * months + residual) * 100) / 100,
    };
  }
}

module.exports = LeasingPayment;
