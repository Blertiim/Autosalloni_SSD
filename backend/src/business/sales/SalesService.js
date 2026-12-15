const saleRepository = require('../../data/sales/SaleRepository');
const inventoryService = require('../inventory/InventoryService');
const customerService = require('../customers/CustomerService');
const eventBus = require('../../shared/EventBus');
const AppError = require('../../shared/AppError');
const CashPayment = require('./payment/CashPayment');
const FinancingPayment = require('./payment/FinancingPayment');
const LeasingPayment = require('./payment/LeasingPayment');

const CANCEL_LIMIT_DAYS = 14;

class SalesService {
  constructor() {
    this.strategies = {
      cash: new CashPayment(),
      financing: new FinancingPayment(),
      leasing: new LeasingPayment(),
    };
  }

  getStrategy(method) {
    const strategy = this.strategies[method];
    if (!strategy) {
      throw new AppError('Menyra e pageses nuk eshte valide');
    }
    return strategy;
  }

  getMaxDiscount(customer, price) {
    const percent = customer.getCategory() === 'VIP' ? 0.15 : 0.1;
    return Math.round(price * percent);
  }

  // llogarit oferten pa e ruajtur shitjen
  calculateOffer(data) {
    const vehicle = inventoryService.getVehicle(data.vehicleId);
    const customer = customerService.getCustomer(data.customerId);

    if (!['available', 'reserved'].includes(vehicle.status)) {
      throw new AppError('Ky automjet nuk mund te shitet tani');
    }

    const discount = Number(data.discount) || 0;
    const maxDiscount = this.getMaxDiscount(customer, vehicle.price);
    if (discount < 0 || discount > maxDiscount) {
      throw new AppError(`Zbritja maksimale per kete klient eshte ${maxDiscount} EUR`);
    }

    const finalPrice = vehicle.price - discount;
    const payment = this.getStrategy(data.paymentMethod).calculate(finalPrice, data);

    return {
      vehicle: vehicle.toJSON(),
      customer: customer.toJSON(),
      basePrice: vehicle.price,
      discount,
      maxDiscount,
      finalPrice,
      paymentMethod: data.paymentMethod,
      ...payment,
    };
  }

  createSale(data, employee) {
    const offer = this.calculateOffer(data);

    inventoryService.markAsSold(offer.vehicle.id);

    const sale = saleRepository.create({
      invoiceNumber: this.nextInvoiceNumber(),
      vehicleId: offer.vehicle.id,
      vehicleLabel: `${offer.vehicle.make} ${offer.vehicle.model} (${offer.vehicle.year})`,
      vin: offer.vehicle.vin,
      customerId: offer.customer.id,
      customerName: offer.customer.fullName,
      employee: employee.fullName,
      basePrice: offer.basePrice,
      discount: offer.discount,
      finalPrice: offer.finalPrice,
      paymentMethod: offer.paymentMethod,
      downPayment: offer.downPayment,
      months: offer.months,
      monthlyPayment: offer.monthlyPayment,
      totalToPay: offer.totalToPay,
      warrantyMonths: offer.vehicle.warrantyMonths,
      status: 'completed',
      date: new Date().toISOString(),
    });

    eventBus.publish('sale.completed', sale);
    return sale;
  }

  cancelSale(id, reason) {
    const sale = this.getSale(id);
    if (sale.status !== 'completed') {
      throw new AppError('Shitja eshte anuluar me pare');
    }

    const days = (Date.now() - new Date(sale.date)) / (1000 * 60 * 60 * 24);
    if (days > CANCEL_LIMIT_DAYS) {
      throw new AppError(`Shitja mund te anulohet vetem brenda ${CANCEL_LIMIT_DAYS} diteve`);
    }

    inventoryService.returnToStock(sale.vehicleId);
    const updated = saleRepository.update(id, {
      status: 'cancelled',
      cancelReason: reason || '',
      cancelledAt: new Date().toISOString(),
    });

    eventBus.publish('sale.cancelled', updated);
    return updated;
  }

  getSales(filters = {}) {
    let sales = [...saleRepository.findAll()];
    if (filters.status) {
      sales = sales.filter((s) => s.status === filters.status);
    }
    if (filters.customerId) {
      sales = sales.filter((s) => s.customerId === Number(filters.customerId));
    }
    return sales.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  getSale(id) {
    const sale = saleRepository.findById(id);
    if (!sale) {
      throw new AppError('Shitja nuk u gjet', 404);
    }
    return sale;
  }

  // perdoret nga moduli i servisit per te kontrolluar garancine
  getWarrantyInfo(vehicleId) {
    const sale = saleRepository.findCompletedByVehicle(vehicleId);
    if (!sale) {
      return { sold: false, underWarranty: false };
    }

    const warrantyEnd = new Date(sale.date);
    warrantyEnd.setMonth(warrantyEnd.getMonth() + sale.warrantyMonths);

    return {
      sold: true,
      saleId: sale.id,
      customerId: sale.customerId,
      warrantyEnd: warrantyEnd.toISOString(),
      underWarranty: warrantyEnd > new Date(),
    };
  }

  getStats() {
    const completed = saleRepository.findAll().filter((s) => s.status === 'completed');
    const now = new Date();
    const thisMonth = completed.filter((s) => {
      const d = new Date(s.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });

    const byMethod = {};
    Object.keys(this.strategies).forEach((m) => {
      byMethod[m] = completed.filter((s) => s.paymentMethod === m).length;
    });

    return {
      totalSales: completed.length,
      totalRevenue: completed.reduce((sum, s) => sum + s.finalPrice, 0),
      salesThisMonth: thisMonth.length,
      revenueThisMonth: thisMonth.reduce((sum, s) => sum + s.finalPrice, 0),
      byPaymentMethod: byMethod,
    };
  }

  nextInvoiceNumber() {
    const year = new Date().getFullYear();
    const count = saleRepository.findAll().length + 1;
    return `INV-${year}-${String(count).padStart(4, '0')}`;
  }
}

module.exports = new SalesService();
