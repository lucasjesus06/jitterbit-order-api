/**
 * Use Case: Criar Pedido
 * Orquestra a criação de um novo pedido:
 * 1. Faz o mapping do body para a entidade Order
 * 2. Verifica duplicidade
 * 3. Persiste no repositório
 */
const Order    = require('../../../domain/order/Order');
const AppError = require('../../../domain/shared/AppError');

class CreateOrderUseCase {
  /** @param {IOrderRepository} orderRepository */
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  /**
   * @param {object} body - Body da requisição (formato PT-BR)
   * @returns {object} Pedido criado no formato serializado
   * @throws {AppError} 409 se o pedido já existir
   */
  async execute(body) {
    const order  = Order.fromRequest(body);
    const exists = await this.orderRepository.exists(order.orderId);

    if (exists) throw new AppError('Pedido já existe.', 409);

    await this.orderRepository.save(order);
    return order.toJSON();
  }
}

module.exports = CreateOrderUseCase;
