/**
 * Use Case: Listar Pedidos com Paginação
 * Suporta os query params: page (padrão 1) e limit (padrão 10, máx 100)
 */
class ListOrdersUseCase {
  /** @param {IOrderRepository} orderRepository */
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }

  /**
   * @param {{ page?: number, limit?: number }} params
   * @returns {{ data: object[], pagination: object }}
   */
  async execute({ page = 1, limit = 10 } = {}) {
    // Sanitiza os parâmetros
    const parsedPage  = Math.max(1, parseInt(page)  || 1);
    const parsedLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const offset      = (parsedPage - 1) * parsedLimit;

    const { data, total } = await this.orderRepository.findAll({ limit: parsedLimit, offset });

    return {
      data,
      pagination: {
        page:       parsedPage,
        limit:      parsedLimit,
        total,
        totalPages: Math.ceil(total / parsedLimit)
      }
    };
  }
}

module.exports = ListOrdersUseCase;
