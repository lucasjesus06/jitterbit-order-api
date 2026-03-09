/**
 * Use Case: Atualizar Pedido
 * Substitui os dados de um pedido existente pelo ID informado na URL.
 */
const Order    = require('../../../domain/order/Order');
const AppError = require('../../../domain/shared/AppError');

class UpdateOrderUseCase {
  /** @param {IOrderRepository} orderRepository */
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  /**
   * @param {string} orderId - ID do pedido (vem da URL)
   * @param {object} body    - Novos dados do pedido (formato PT-BR)
   * @returns {object} Pedido atualizado serializado
   * @throws {AppError} 404 se o pedido não existir
   */
  async execute(orderId, body) {
    const exists = await this.orderRepository.exists(orderId);
    if (!exists) throw new AppError('Pedido não encontrado.', 404);

    // O orderId vem da URL — não do body — para evitar inconsistências
    const order = Order.fromRequest({ ...body, numeroPedido: orderId });
    await this.orderRepository.update(order);
    return order.toJSON();
  }
}

module.exports = UpdateOrderUseCase;
