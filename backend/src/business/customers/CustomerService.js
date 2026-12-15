const customerRepository = require('../../data/customers/CustomerRepository');
const interactionRepository = require('../../data/customers/InteractionRepository');
const inventoryService = require('../inventory/InventoryService');
const eventBus = require('../../shared/EventBus');
const Customer = require('./Customer');
const AppError = require('../../shared/AppError');

const INTERACTION_TYPES = ['call', 'visit', 'test_drive', 'email'];

class CustomerService {
  constructor() {
    eventBus.subscribe('sale.completed', (sale) => this.registerPurchase(sale));
    eventBus.subscribe('sale.cancelled', (sale) => this.removePurchase(sale));
  }

  getCustomers(search) {
    let customers = customerRepository.findAll().map((c) => new Customer(c));
    if (search) {
      const text = search.toLowerCase();
      customers = customers.filter((c) =>
        `${c.getFullName()} ${c.phone} ${c.personalNumber}`.toLowerCase().includes(text)
      );
    }
    return customers.map((c) => c.toJSON());
  }

  getCustomer(id) {
    const data = customerRepository.findById(id);
    if (!data) {
      throw new AppError('Klienti nuk u gjet', 404);
    }
    return new Customer(data);
  }

  addCustomer(data) {
    const customer = new Customer({ ...data, purchasesCount: 0, totalSpent: 0 });
    customer.validate();

    if (customerRepository.findByPersonalNumber(customer.personalNumber)) {
      throw new AppError('Ekziston nje klient me kete numer personal');
    }

    const { id, fullName, category, ...toSave } = customer.toJSON();
    return new Customer(customerRepository.create(toSave)).toJSON();
  }

  updateCustomer(id, data) {
    const current = this.getCustomer(id);
    const updated = new Customer({
      ...current.toJSON(),
      ...data,
      id: current.id,
      purchasesCount: current.purchasesCount,
      totalSpent: current.totalSpent,
    });
    updated.validate();

    const other = customerRepository.findByPersonalNumber(updated.personalNumber);
    if (other && other.id !== current.id) {
      throw new AppError('Ekziston nje klient me kete numer personal');
    }

    const { fullName, category, ...toSave } = updated.toJSON();
    return new Customer(customerRepository.update(id, toSave)).toJSON();
  }

  removeCustomer(id) {
    const customer = this.getCustomer(id);
    if (customer.purchasesCount > 0) {
      throw new AppError('Klienti ka blerje te regjistruara dhe nuk mund te fshihet');
    }
    interactionRepository.deleteByCustomer(id);
    customerRepository.delete(id);
  }

  getInteractions(customerId) {
    this.getCustomer(customerId);
    return interactionRepository.findByCustomer(customerId);
  }

  addInteraction(customerId, data, employee) {
    this.getCustomer(customerId);

    if (!INTERACTION_TYPES.includes(data.type)) {
      throw new AppError('Lloji i kontaktit nuk eshte valid');
    }

    let vehicleLabel = null;
    if (data.type === 'test_drive') {
      if (!data.vehicleId) {
        throw new AppError('Per test drive duhet te zgjidhet automjeti');
      }
      const vehicle = inventoryService.getVehicle(data.vehicleId);
      if (vehicle.status === 'sold') {
        throw new AppError('Automjeti eshte shitur');
      }
      vehicleLabel = `${vehicle.make} ${vehicle.model} (${vehicle.year})`;
    }

    return interactionRepository.create({
      customerId: Number(customerId),
      type: data.type,
      note: data.note || '',
      vehicleId: data.vehicleId ? Number(data.vehicleId) : null,
      vehicleLabel,
      employee: employee.fullName,
      date: new Date().toISOString(),
    });
  }

  registerPurchase(sale) {
    const customer = this.getCustomer(sale.customerId);
    customerRepository.update(customer.id, {
      purchasesCount: customer.purchasesCount + 1,
      totalSpent: customer.totalSpent + sale.finalPrice,
    });
  }

  removePurchase(sale) {
    const customer = this.getCustomer(sale.customerId);
    customerRepository.update(customer.id, {
      purchasesCount: Math.max(customer.purchasesCount - 1, 0),
      totalSpent: Math.max(customer.totalSpent - sale.finalPrice, 0),
    });
  }
}

module.exports = new CustomerService();
