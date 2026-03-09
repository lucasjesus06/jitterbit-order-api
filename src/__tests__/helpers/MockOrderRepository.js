/**
 * Repositório em memória para testes — não usa banco de dados.
 */
class MockOrderRepository {
  constructor() { this.orders = new Map(); }

  async save(order)          { this.orders.set(order.orderId, order.toJSON()); }
  async findById(orderId)    { return this.orders.get(orderId) || null; }
  async exists(orderId)      { return this.orders.has(orderId); }
  async delete(orderId)      { this.orders.delete(orderId); }
  async update(order)        { this.orders.set(order.orderId, order.toJSON()); }
  async findAll({ limit = 10, offset = 0 } = {}) {
    const all   = Array.from(this.orders.values());
    const data  = all.slice(offset, offset + limit);
    return { data, total: all.length };
  }
}

module.exports = MockOrderRepository;
