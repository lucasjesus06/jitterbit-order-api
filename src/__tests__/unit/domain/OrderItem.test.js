const OrderItem = require('../../../domain/order/OrderItem');
const AppError  = require('../../../domain/shared/AppError');

describe('OrderItem — entidade de domínio', () => {
  it('cria item válido', () => {
    const i = new OrderItem({ productId: 1, quantity: 2, price: 50 });
    expect(i.productId).toBe(1);
    expect(i.quantity).toBe(2);
    expect(i.price).toBe(50);
    expect(i.total).toBe(100);
  });

  it('lança AppError se productId ausente', () => {
    expect(() => new OrderItem({ quantity: 1, price: 10 })).toThrow(AppError);
  });

  it('lança AppError se quantity <= 0', () => {
    expect(() => new OrderItem({ productId: 1, quantity: 0, price: 10 })).toThrow(AppError);
  });

  it('lança AppError se price negativo', () => {
    expect(() => new OrderItem({ productId: 1, quantity: 1, price: -1 })).toThrow(AppError);
  });

  it('aceita price = 0', () => {
    expect(() => new OrderItem({ productId: 1, quantity: 1, price: 0 })).not.toThrow();
  });
});
