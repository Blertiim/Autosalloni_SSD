const crypto = require('crypto');
const Database = require('../Database');
const AppError = require('../AppError');

class AuthService {
  constructor() {
    this.db = Database.getInstance();
    this.sessions = new Map();
  }

  hashPassword(password, salt) {
    return crypto.scryptSync(password, salt, 32).toString('hex');
  }

  login(username, password) {
    const user = this.db.getCollection('users').find((u) => u.username === username);
    if (!user || this.hashPassword(password, user.salt) !== user.passwordHash) {
      throw new AppError('Emri i perdoruesit ose fjalekalimi eshte gabim', 401);
    }

    const token = crypto.randomBytes(24).toString('hex');
    const sessionUser = { id: user.id, username: user.username, fullName: user.fullName, role: user.role };
    this.sessions.set(token, sessionUser);
    return { token, user: sessionUser };
  }

  logout(token) {
    this.sessions.delete(token);
  }

  getUserByToken(token) {
    return this.sessions.get(token) || null;
  }
}

module.exports = new AuthService();
