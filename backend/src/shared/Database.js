const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../../storage/db.json');
const SEED_FILE = path.join(__dirname, '../../storage/seed.json');

// Singleton: e gjithe aplikacioni punon me te njejten instance te databazes
class Database {
  static instance = null;

  static getInstance() {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  constructor() {
    if (!fs.existsSync(DB_FILE)) {
      fs.copyFileSync(SEED_FILE, DB_FILE);
    }
    this.data = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  }

  getCollection(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    return this.data[name];
  }

  nextId(name) {
    const items = this.getCollection(name);
    if (items.length === 0) return 1;
    return Math.max(...items.map((i) => i.id)) + 1;
  }

  save() {
    fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2));
  }
}

module.exports = Database;
