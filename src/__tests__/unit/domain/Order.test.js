const Order     = require('../../../domain/order/Order');
const OrderItem = require('../../../domain/order/OrderItem');
const AppError  = require('../../../domain/shared/AppError');

describe('Order — entidade de domínio', () => {

  describe('Construtor', () => {
    it('cria Order válida com todos os campos', () => {
      const o = new Order({ orderId: 'ABC', value: 100, creationDate: '2023-07-19T12:00:00.000Z', items: [] });
      expect(o.orderId).toBe('ABC');
      expect(o.value).toBe(100);
      expect(o.items).toEqual([]);
    });

    it('lança AppError se orderId ausente', () => {
      expect(() => new Order({ value: 100, creationDate: '2023-07-19T12:00:00.000Z' }))
        .toThrow(AppError);
    });

    it('lança AppError se value negativo', () => {
      expect(() => new Order({ orderId: 'X', value: -1, creationDate: '2023-07-19T12:00:00.000Z' }))
        .toThrow(AppError);
    });

    it('lança AppError se creationDate inválido', () => {
      expect(() => new Order({ orderId: 'X', value: 10, creationDate: 'data-invalida' }))
        .toThrow(AppError);
    });
  });

  describe('fromRequest — mapping PT→EN', () => {
    it('mapeia corretamente os campos do body', () => {
      const o = Order.fromRequest({
        numeroPedido: 'v10089015vdb-01',
        valorTotal:   10000,
        dataCriacao:  '2023-07-19T12:24:11.529Z',
        items: [{ idItem: '2434', quantidadeItem: 1, valorItem: 1000 }]
      });
      expect(o.orderId).toBe('v10089015vdb-01');
      expect(o.value).toBe(10000);
      expect(o.items[0].productId).toBe(2434);
      expect(o.items[0].quantity).toBe(1);
      expect(o.items[0].price).toBe(1000);
    });

    it('toJSON retorna formato correto', () => {
      const o = Order.fromRequest({
        numeroPedido: 'ABC', valorTotal: 500, dataCriacao: '2023-07-19T12:00:00.000Z',
        items: [{ idItem: '1', quantidadeItem: 2, valorItem: 250 }]
      });
      const json = o.toJSON();
      expect(json).toHaveProperty('orderId', 'ABC');
      expect(json).toHaveProperty('value', 500);
      expect(json).toHaveProperty('creationDate');
      expect(json.items[0]).toEqual({ productId: 1, quantity: 2, price: 250 });
    });
  });
});
