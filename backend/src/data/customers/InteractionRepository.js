const Database = require('../../shared/Database');

class InteractionRepository {
  constructor() {
    this.db = Database.getInstance();
  }

  findByCustomer(customerId) {
    return this.db
      .getCollection('interactions')
      .filter((i) => i.customerId === Number(customerId))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  create(interaction) {
    const newInteraction = { ...interaction, id: this.db.nextId('interactions') };
    this.db.getCollection('interactions').push(newInteraction);
    this.db.save();
    return newInteraction;
  }

  deleteByCustomer(customerId) {
    const list = this.db.getCollection('interactions');
    this.db.data.interactions = list.filter((i) => i.customerId !== Number(customerId));
    this.db.save();
  }
}

module.exports = new InteractionRepository();
