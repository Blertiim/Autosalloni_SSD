const serviceOrderRepository = require('../../data/service/ServiceOrderRepository');
const inventoryService = require('../inventory/InventoryService');
const customerService = require('../customers/CustomerService');
const salesService = require('../sales/SalesService');
const eventBus = require('../../shared/EventBus');
const ServiceOrder = require('./ServiceOrder');
const AppError = require('../../shared/AppError');

const MECHANICS = ['Arben Krasniqi', 'Driton Berisha', 'Valon Gashi'];

class ServiceOrderService {
  constructor() {
    eventBus.subscribe('sale.cancelled', (sale) => this.cancelOrdersOfSale(sale));
  }

  // nese shitja anulohet, porosite e hapura te klientit per ate automjet nuk vlejne me
  cancelOrdersOfSale(sale) {
    const active = serviceOrderRepository.findActiveByVehicle(sale.vehicleId);
    if (active && active.customerId === sale.customerId) {
      serviceOrderRepository.update(active.id, { status: 'cancelled', closedAt: new Date().toISOString() });
    }
  }

  getMechanics() {
    return MECHANICS;
  }

  getOrders(filters = {}) {
    let orders = serviceOrderRepository.findAll().map((o) => new ServiceOrder(o));
    if (filters.status) {
      orders = orders.filter((o) => o.status === filters.status);
    }
    if (filters.vehicleId) {
      orders = orders.filter((o) => o.vehicleId === Number(filters.vehicleId));
    }
    return orders
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map((o) => o.toJSON());
  }

  getOrder(id) {
    const data = serviceOrderRepository.findById(id);
    if (!data) {
      throw new AppError('Porosia e servisit nuk u gjet', 404);
    }
    return new ServiceOrder(data);
  }

  createOrder(data) {
    const vehicle = inventoryService.getVehicle(data.vehicleId);

    if (serviceOrderRepository.findActiveByVehicle(vehicle.id)) {
      throw new AppError('Ky automjet ka tashme nje porosi te hapur ne servis');
    }

    const order = new ServiceOrder({
      orderNumber: this.nextOrderNumber(),
      vehicleId: vehicle.id,
      vehicleLabel: `${vehicle.make} ${vehicle.model} (${vehicle.year})`,
      type: data.type,
      description: data.description,
      mechanic: data.mechanic,
      laborCost: data.laborCost,
      partsCost: data.partsCost,
      customerId: null,
      customerName: null,
      underWarranty: false,
      status: 'open',
      createdAt: new Date().toISOString(),
    });

    if (vehicle.status === 'sold') {
      // automjet i shitur nga ne, pra klienti e sjell per servis
      if (order.type === 'preparation') {
        throw new AppError('Pergatitja per shitje behet vetem per automjetet ne stok');
      }
      const warranty = salesService.getWarrantyInfo(vehicle.id);
      const customer = customerService.getCustomer(warranty.customerId);
      order.customerId = customer.id;
      order.customerName = customer.getFullName();
      order.underWarranty = warranty.underWarranty;
    } else if (vehicle.status !== 'available') {
      throw new AppError('Automjeti eshte i rezervuar ose tashme ne servis');
    }

    if (!MECHANICS.includes(order.mechanic)) {
      throw new AppError('Mekaniku nuk ekziston');
    }
    order.validate();

    if (order.isInternal()) {
      inventoryService.sendToService(vehicle.id);
    }

    const saved = serviceOrderRepository.create(order.toJSON());
    return new ServiceOrder(saved).toJSON();
  }

  updateCosts(id, data) {
    const order = this.getOrder(id);
    if (['completed', 'cancelled'].includes(order.status)) {
      throw new AppError('Porosia eshte mbyllur');
    }
    order.laborCost = Number(data.laborCost) || 0;
    order.partsCost = Number(data.partsCost) || 0;
    if (data.description) order.description = data.description;
    order.validate();

    return new ServiceOrder(serviceOrderRepository.update(id, order.toJSON())).toJSON();
  }

  changeStatus(id, newStatus) {
    const order = this.getOrder(id);
    order.moveTo(newStatus);

    if (newStatus === 'completed' && order.laborCost + order.partsCost === 0) {
      throw new AppError('Shenoni kostot para se ta perfundoni porosine');
    }

    const changes = { status: newStatus };
    if (newStatus === 'completed' || newStatus === 'cancelled') {
      changes.closedAt = new Date().toISOString();
      if (order.isInternal()) {
        inventoryService.returnFromService(order.vehicleId);
      }
    }

    return new ServiceOrder(serviceOrderRepository.update(id, changes)).toJSON();
  }

  getStats() {
    const orders = this.getOrders();
    const completed = orders.filter((o) => o.status === 'completed');
    return {
      open: orders.filter((o) => o.status === 'open').length,
      inProgress: orders.filter((o) => o.status === 'in_progress').length,
      completed: completed.length,
      income: completed.reduce((sum, o) => sum + o.customerPrice, 0),
      warrantyCost: completed
        .filter((o) => o.underWarranty && o.type === 'repair')
        .reduce((sum, o) => sum + o.totalCost, 0),
    };
  }

  nextOrderNumber() {
    const count = serviceOrderRepository.findAll().length + 1;
    return `SRV-${String(count).padStart(4, '0')}`;
  }
}

module.exports = new ServiceOrderService();
