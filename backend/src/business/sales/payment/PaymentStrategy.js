class PaymentStrategy {
  constructor(name) {
    this.name = name;
  }

  // kthen { downPayment, months, monthlyPayment, totalToPay }
  calculate(price, options) {
    throw new Error('calculate() duhet te implementohet');
  }

  monthlyInstallment(amount, yearlyRate, months) {
    const r = yearlyRate / 12;
    if (r === 0) return amount / months;
    return (amount * r) / (1 - Math.pow(1 + r, -months));
  }
}

module.exports = PaymentStrategy;
