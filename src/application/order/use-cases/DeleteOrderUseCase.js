/**
 * Use Case: Deletar Pedido
 */
const AppError = require('../../../domain/shared/AppError');

class DeleteOrderUseCase {
  /** @param {IOrderRepository} orderRepository */
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  /**
   * @param {string} orderId - ID do pedido a ser removido
   * @returns {{ mensagem: string }}
   * @throws {AppError} 404 se o pedido não existir
   */
  async execute(orderId) {
    const exists = await this.orderRepository.exists(orderId);
    if (!exists) throw new AppError('Pedido não encontrado.', 404);

    await this.orderRepository.delete(orderId);
    return { mensagem: 'Pedido deletado com sucesso.' };
  }
}

module.exports = DeleteOrderUseCase;
