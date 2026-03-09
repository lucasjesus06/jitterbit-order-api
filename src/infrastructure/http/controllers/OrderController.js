/**
 * Controller de Pedidos.
 */
class OrderController {
  constructor({ createOrderUseCase, getOrderUseCase, listOrdersUseCase, updateOrderUseCase, deleteOrderUseCase }) {
    this.createOrderUseCase  = createOrderUseCase;
    this.getOrderUseCase     = getOrderUseCase;
    this.listOrdersUseCase   = listOrdersUseCase;
    this.updateOrderUseCase  = updateOrderUseCase;
    this.deleteOrderUseCase  = deleteOrderUseCase;
  }

  /** POST /order */
  async create(req, res, next) {
    try {
      const result = await this.createOrderUseCase.execute(req.body);
      return res.status(201).json(result);
    } catch (err) { next(err); }
  }

  /** GET /order/:numeroPedido */
  async getById(req, res, next) {
    try {
      const order = await this.getOrderUseCase.execute(req.params.numeroPedido);
      return res.status(200).json(order.toJSON ? order.toJSON() : order);
    } catch (err) { next(err); }
  }

  /**
   * GET /order/list?page=1&limit=10
   * Suporta paginação via query params
   */
  async list(req, res, next) {
    try {
      const result = await this.listOrdersUseCase.execute(req.query);
      return res.status(200).json(result);
    } catch (err) { next(err); }
  }

  /** PUT /order/:numeroPedido */
  async update(req, res, next) {
    try {
      const result = await this.updateOrderUseCase.execute(req.params.numeroPedido, req.body);
      return res.status(200).json(result);
    } catch (err) { next(err); }
  }

  /** DELETE /order/:numeroPedido */
  async delete(req, res, next) {
    try {
      const result = await this.deleteOrderUseCase.execute(req.params.numeroPedido);
      return res.status(200).json(result);
    } catch (err) { next(err); }
  }
}

module.exports = OrderController;
