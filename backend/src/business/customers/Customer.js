const AppError = require('../../shared/AppError');

class Customer {
  constructor(data) {
    this.id = data.id;
    this.firstName = (data.firstName || '').trim();
    this.lastName = (data.lastName || '').trim();
    this.personalNumber = (data.personalNumber || '').trim();
    this.phone = (data.phone || '').trim();
    this.email = (data.email || '').trim();
    this.city = data.city || '';
    this.purchasesCount = data.purchasesCount || 0;
    this.totalSpent = data.totalSpent || 0;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  validate() {
    if (!this.firstName || !this.lastName) {
      throw new AppError('Emri dhe mbiemri jane te detyrueshem');
    }
    if (!/^\d{10}$/.test(this.personalNumber)) {
      throw new AppError('Numri personal duhet te kete 10 shifra');
    }
    if (!this.phone) {
      throw new AppError('Numri i telefonit eshte i detyrueshem');
    }
    if (this.email && !this.email.includes('@')) {
      throw new AppError('Email-i nuk eshte valid');
    }
  }

  getFullName() {
    return `${this.firstName} ${this.lastName}`;
  }

  getCategory() {
    if (this.purchasesCount >= 3 || this.totalSpent >= 60000) return 'VIP';
    if (this.purchasesCount >= 1) return 'Regular';
    return 'New';
  }

  toJSON() {
    return {
      id: this.id,
      firstName: this.firstName,
      lastName: this.lastName,
      fullName: this.getFullName(),
      personalNumber: this.personalNumber,
      phone: this.phone,
      email: this.email,
      city: this.city,
      purchasesCount: this.purchasesCount,
      totalSpent: this.totalSpent,
      category: this.getCategory(),
      createdAt: this.createdAt,
    };
  }
}

module.exports = Customer;
