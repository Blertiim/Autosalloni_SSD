const PaymentStrategy = require('./PaymentStrategy');

class CashPayment extends PaymentStrategy {
  constructor() {
    super('cash');
  }

  calculate(price) {
    return {
      downPayment: price,
      months: 0,
      monthlyPayment: 0,
      totalToPay: price,
    };
  }
}

module.exports = CashPayment;
