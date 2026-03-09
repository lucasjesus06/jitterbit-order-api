const Order = require('../../../domain/order/Order');

const validOrderData = {
  orderId: 'v10089016vdb',
  value: 10000,
  creationDate: '2023-07-19T12:24:11.529Z',
  items: [{ productId: '2434', quantity: 1, price: 1000 }]
};

const validRequestBody = {
  numeroPedido: 'v10089016vdb',
  valorTotal: 10000,
  dataCriacao: '2023-07-19T12:24:11.529Z',
  items: [{ idItem: '2434', quantidadeItem: 1, valorItem: 1000 }]
};

function makeOrder(overrides = {}) {
  return new Order({ ...validOrderData, ...overrides });
}

function makeMockRepository(overrides = {}) {
  return {
    save:     jest.fn().mockResolvedValue(undefined),
    findById: jest.fn().mockResolvedValue(makeOrder()),
    findAll:  jest.fn().mockResolvedValue([makeOrder()]),
    update:   jest.fn().mockResolvedValue(undefined),
    delete:   jest.fn().mockResolvedValue(undefined),
    exists:   jest.fn().mockResolvedValue(false),
    ...overrides
  };
}

module.exports = { validOrderData, validRequestBody, makeOrder, makeMockRepository };
