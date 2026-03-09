/**
 * Aggregate Root de domínio: Pedido.
 * Centraliza as regras de negócio relacionadas a um pedido e seus itens.
 * Realiza o mapping entre o formato da requisição (PT) e o formato interno (EN).
 */
const AppError  = require('../shared/AppError');
const OrderItem = require('./OrderItem');

class Order {
  /**
   * @param {object}      param0
   * @param {string}      param0.orderId      - Identificador único do pedido
   * @param {number}      param0.value        - Valor total do pedido
   * @param {string|Date} param0.creationDate - Data de criação (ISO 8601)
   * @param {object[]}    param0.items        - Lista de itens do pedido
   */
  constructor({ orderId, value, creationDate, items = [] }) {
    this._validate({ orderId, value, creationDate });
    this.orderId      = orderId;
    this.value        = Number(value);
    this.creationDate = new Date(creationDate).toISOString();
    this.items        = items.map(i => i instanceof OrderItem ? i : new OrderItem(i));
  }

  /** Valida as regras de negócio do pedido */
  _validate({ orderId, value, creationDate }) {
    if (!orderId || typeof orderId !== 'string')
      throw new AppError('orderId é obrigatório.');
    if (value === undefined || value < 0)
      throw new AppError('value deve ser um valor não negativo.');
    if (!creationDate || isNaN(new Date(creationDate)))
      throw new AppError('creationDate inválido.');
  }

  /**
   * Factory: cria um Order a partir do body da requisição (formato PT-BR).
   * Realiza o mapping: numeroPedido→orderId, valorTotal→value, etc.
   * @param {object} body - Body da requisição HTTP
   * @returns {Order}
   */
  static fromRequest(body) {
    return new Order({
      orderId:      body.numeroPedido,
      value:        body.valorTotal,
      creationDate: body.dataCriacao,
      items: (body.items || []).map(i => new OrderItem({
        productId: i.idItem,
        quantity:  i.quantidadeItem,
        price:     i.valorItem
      }))
    });
  }

  /** Serializa o pedido para persistência ou resposta HTTP */
  toJSON() {
    return {
      orderId:      this.orderId,
      value:        this.value,
      creationDate: this.creationDate,
      items:        this.items.map(i => i.toJSON())
    };
  }
}

module.exports = Order;
