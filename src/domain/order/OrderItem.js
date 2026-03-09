/**
 * Entidade de domínio: Item de Pedido.
 * Representa um produto dentro de um pedido com quantidade e preço.
 * Contém validações de negócio próprias.
 */
const AppError = require('../shared/AppError');

class OrderItem {
  /**
   * @param {object} param0
   * @param {string|number} param0.productId - ID do produto
   * @param {number}        param0.quantity  - Quantidade (deve ser > 0)
   * @param {number}        param0.price     - Preço unitário (deve ser >= 0)
   */
  constructor({ productId, quantity, price }) {
    this._validate({ productId, quantity, price });
    this.productId = Number(productId);
    this.quantity  = Number(quantity);
    this.price     = Number(price);
  }

  /** Valida as regras de negócio do item */
  _validate({ productId, quantity, price }) {
    if (!productId)
      throw new AppError('productId é obrigatório.');
    if (!quantity || quantity <= 0)
      throw new AppError('quantity deve ser maior que zero.');
    if (price === undefined || price < 0)
      throw new AppError('price deve ser um valor não negativo.');
  }

  /** Retorna o valor total do item (quantity * price) */
  get total() {
    return this.quantity * this.price;
  }

  /** Serializa o item para persistência ou resposta HTTP */
  toJSON() {
    return {
      productId: this.productId,
      quantity:  this.quantity,
      price:     this.price
    };
  }
}

module.exports = OrderItem;
