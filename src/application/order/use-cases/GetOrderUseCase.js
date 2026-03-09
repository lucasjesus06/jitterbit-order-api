/**
 * Use Case: Buscar Pedido por ID
 */
const AppError = require('../../../domain/shared/AppError');

class GetOrderUseCase {
  /** @param {IOrderRepository} orderRepository */
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  /**
   * @param {string} orderId - ID do pedido a ser buscado
   * @returns {Order}
   * @throws {AppError} 404 se não encontrado
   */
  async execute(orderId) {
    const order = await this.orderRepository.findById(orderId);
    if (!order) throw new AppError('Pedido não encontrado.', 404);
    return order;
  }
}

module.exports = GetOrderUseCase;
