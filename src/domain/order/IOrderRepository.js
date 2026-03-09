class IOrderRepository {
  async save(order)       { throw new Error('Not implemented'); }
  async findById(orderId) { throw new Error('Not implemented'); }
  async findAll()         { throw new Error('Not implemented'); }
  async update(order)     { throw new Error('Not implemented'); }
  async delete(orderId)   { throw new Error('Not implemented'); }
  async exists(orderId)   { throw new Error('Not implemented'); }
}
module.exports = IOrderRepository;
