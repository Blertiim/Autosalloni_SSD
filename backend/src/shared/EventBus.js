// Observer: modulet publikojne ngjarje dhe modulet tjera abonohen pa e njohur njera-tjetren
class EventBus {
  constructor() {
    this.listeners = {};
  }

  subscribe(eventName, callback) {
    if (!this.listeners[eventName]) {
      this.listeners[eventName] = [];
    }
    this.listeners[eventName].push(callback);
  }

  publish(eventName, payload) {
    const callbacks = this.listeners[eventName] || [];
    callbacks.forEach((cb) => cb(payload));
  }
}

module.exports = new EventBus();
